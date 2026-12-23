---
title: 'Training a Unitree Go2 to Walk with PPO in Isaac Lab (Part 2)'
description: 'Implementing PPO for quadruped locomotion in Isaac Lab: the environment, actor and critic networks, the clipped policy loss, value loss and entropy bonus, and training 4,096 Unitree Go2s at once.'
pubDate: 'Oct 24 2026'
category: robotics
tags: ['RL', 'simulation']
placeholder: false
---
# Training Quadrupeds with RL (Part 2)

SAVANNA CAMPBELL

OCT 24, 2026

Okay we did a lot of theory last time about general Reinforcement Learning. It’s time to implement it!

We’re going to build out the implementation in Isaac Sim.

For transparency: since this is a math blog (not a coding blog), Claude will be doing most of the implementation. While we’ll check the code, we won’t be writing it.

![Code Monkey Claude](/images/RL2/codemonkey.jpg)

^ Code Monkey Claude

Anyway, let’s get to it!

So if you remember from last time, we’ve got a general system where our robot observes the world, acts, and then receives feedback. And if you made it to the end of the article, you know that that learning got pretty complicated. So, I updated our block diagram to be a little more accurate:

![Actor-critic PPO block diagram](/images/RL2/blockdiagram.png)

Don’t let this scare you, we’re going to take it step by step.

Our first true task is defining our environment. After all: where even is our robot?

## Environment

Instead of building the environment from scratch, we’re building on top of Isaac Lab’s existing Unitree Go2 Locomotion Task. This means that Isaac Lab’s already loaded in the robot, the terrain, the observations, the action formatting, the joint control, the rewards, the resets, and the termination conditions.

The robot is our lovely Unitree Go2. We’re running 4,096 of them simultaneously.

The terrain is going to be flat ground — we’re not too worried about different terrains yet.

The observation vector is a little different. It’s what we defined in part one minus the 108 terrain points. So a 48 element vector. This isn’t a big deal since the terrain is entirely flat, so we’ll keep using it.

The actions are set up as offsets from the default leg position, which is exactly what we wanted. In terms of joint control — do you remember our PD controller? Well that’s what they’ve implemented! They’ve set our stiffness ($K_p$) to 25.0 and our damping ($K_d$) to 0.5.

Keep in mind that our PD controller can request more torque than our motors can provide. Isaac Lab deals with this by clipping our torque to the possible range. Their clipping is also dependent on the speed of the motor. Fun fact: higher speeds have more restrictive torque limits. Can you guess why? (Hint: it has something to do with back emf.)

During our training process, we’ll have to tune the rewards in response to how our robot trains (for example, does it learn to walk or does it start sliding?) so for now we’re using the ones Isaac Lab set up. Their weights are a little different from the last article, but it doesn’t really matter.

Now let’s talk for a second about how our robots generate data. They start off in a random starting position (also defined for us by Isaac Lab). Then they sample an action. From this interaction, we record a “transition”, consisting of

$$
(o_t,a_t,r_t,o_{t+1},d_t)
$$

our observation, action, reward for that action, subsequent observation, and $d_t$. Now that last term defines whether or not the robot’s episode has ended.

An episode is how much time we’re going to give our robot to complete its task (in this case the task is walking). Isaac Lab configures our episodes so that they end either if

- the attempt has lasted 20 simulated seconds

    - Side Note: simulated time is not the same as regular time. Our sim sets each timestep to 0.005 simulated seconds and pulls an action every 0.02 simulated seconds, so our robot is reset automatically every 20/0.02 = 1000 policy steps

- the robot’s base receives a force exceeding 1N (it falls over)

These are our termination conditions. Once these are met, the robot resets. Isaac Lab takes care of the reset conditions as well by starting it in another random position.

Okay, next part!

## Building the Neural Net

### The Actor

We know that our actions are sampled from a diagonal multivariate Gaussian distribution. However, we never talked about how to get the means of that distribution. This is where our actor comes in.

The actor is a neural network that takes our observation vector and outputs the means of our distribution.

If you remember from the last article, our observation vector had 156 elements and our action vector had 12 elements, meaning our actor is going to map like this:

$$
f_\theta = \mathbb{R}^{156}\to\mathbb{R}^{12}
$$

We’re going to use an MLP (multilayer perceptron) as our neural network. The idea behind an MLP is that it’s a bunch of layers connected together. Each layer has a series of nodes. We get to define the input and the output nodes, but in the middle layers (called the hidden layers) we don’t know what the nodes represent.

![Input, hidden, and output layers cake](/images/RL2/cake.png)

Now to get from one layer to the next we use this equation:

$$
h_{k+1}=\phi(W_kh_k+b_k)
$$

Where h is the vector of nodes at each layer, W is a matrix of weights, and b is a vector of biases. Our weights and biases are what we call “trainable parameters”. Once we’ve applied our weights and biases to our layer, we put the result into $\phi$ which is a nonlinear activation function. The purpose of an activation function is to add nonlinearity into our system, because we can’t represent all relationships linearly. We’re going to use ELU as our activation function. It looks like this:

![ELU activation function](/images/RL2/activatinfunc.png)

Your choice of activation function depends on your application. We chose ELU because it’s what was used in the reference paper, with no guarantees that it’s optimal. Basically, tanh or ReLu could work better, but we’re going to use ELU.

Zooming out, the flat terrain architecture we’ll use looks like this:

![Flat-Terrain Actor Network Architecture](/images/RL2/architecture.png)

Similar to the weights and biases, we’re going let the standard deviations of our gaussian distribution also be trainable parameters. We’ll initialize them as a vector of 1’s.

Once the actor makes a prediction, generating our distribution, we sample an action and receive a reward from it.

### The Critic

Do you remember this guy?

$$
R(\tau)=\sum_{t=0}^{\infty}\gamma^t r_t
$$

This is our discounted return, which tells us how good our trajectory was. Now we run into an issue here: say we get a score of 0.9. That’s pretty high, right? Well what if we expected a return of 1.0? Then 0.9 is bad comparatively. We need to have an expectation of what our return will be.

This gives us the value function:

$$
V^\pi(s)=\mathbb{E}_\pi[G_t\mid s_t=s]
$$

Which says given that the robot is in state s, what’s the average total future reward we’d expect if we followed our current policy?

The problem is that we cannot estimate this for every possible state.

This is where the Critic comes in.

The Critic is a neural network that starts by taking a random guess at our expected return. Then we calculate our actual return and find the error between it and our guess. We follow that by using gradient descent to update the Critic’s weights and biases until it can estimate the value function.

We use the same architecture for our critic that we use for the Actor.

Now the point of all this is to get an equation for our Advantage, which we used in part 1 but didn’t elaborate much on. The Advantage tells us whether our policy has outperformed or underperformed what we expected. Theoretically, we can calculate the advantage through this equation

$$
A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s)
$$

Where V is our expected value from what we think the policy will do and Q is our expected value based on the policy’s first action. This difference will tell us whether or not a specific action is better or worse than our network’s usual behavior. However, we don’t actually know Q, so we estimate it with our actual return:

$$
A^\pi(s,a)=R^\pi(\tau_{t:})-V^\pi(s)
$$

Now what if the PPO needs to compute the advantage but the robot hasn’t completed its episode yet? We solve this with Generalized Advantage Estimation, which is what we use in our program.

We start by calculating temporal-difference residuals:

$$
\delta_t=r_t+\gamma V_\phi(s_{t+1})-V_\phi(s_t)
$$

This tells us the difference between our estimated return and our expected return. The more real rewards we use, the longer this gets:

$$
r_t+\gamma r_{t+1}+\gamma^2r_{t+2}+\ldots+\gamma^n V_\phi(s_{t+n})-V_\phi(s_t)
$$

And we can combine these estimates using a different number of real rewards through this equation:

$$
\hat A_t^{\mathrm{GAE}}=\delta_t+\gamma\lambda\delta_{t+1}+(\gamma\lambda)^2\delta_{t+2}+\ldots
$$

where lambda is between 0 and 1, so we can weight longer horizon estimates differently. The reason we do this is because the shorter horizons have lower variance but can be biased if the critic is inaccurate. Comparatively, the longer horizons have more variance but are more accurate. So we can choose what to prioritize by changing our weights.

## Implementing PPO (Proximal Policy Optimization)

Alright so our robots are up and running and our Actor, Critic, and GAE are defined. Let’s talk about how this all comes together.

We start off running 4096 Go2 robots in parallel. They’re all going to run their own episodes. Now, every 24 transitions we’re going to have something called rollout, meaning the PPO collects the information from every transition (98,304 exactly) and updates the policy.

Zooming in, right after rollout, GAE runs on all of the transitions to compute the returns (to train the critic) and advantages (to train the actor).

Then, we normalize the advantages:

$$
\hat A_i^{\mathrm{norm}}=\frac{\hat A_i-\mu_A}{\sigma_A+\epsilon}
$$

The numerator recenters the advantages around zero and the denominator scales the advantages to have nearly unit variance. The epsilon term is to avoid a divide by zero term.

We continue by randomizing transitions and divide them into 5 minibatches. We perform the following on each minibatch and then repeat over 4 epochs:

### Generate the Actor’s Loss

1. Evaluate the probabilities of the previous actions happening with the current policy

2. Generate the ratio between the probability of actions happening with the current policy versus the old policy

3. Clip based on advantages (algorithm from part 1)

4. Take the clipped ratio times the advantage of each sample and then average them to find the loss

### Calculate the Critic’s Loss

1. Calculate the squared difference between the critic’s expected return and the estimated return

2. Clip the change in the Critic’s expected return, then calculate the error between it and the expected return

3. Choose the larger error. This discourages the Critic from making excessively large changes

### Entropy

Calculate the entropy of the actor’s Gaussian distribution:

$$
H(\pi_\theta)=\frac12\sum_{i=1}^{1}2\ln(2\pi e\sigma_i^2)
$$

To get our final loss we’ll add the loss from the actor and the critic together and subtract the entropy. By subtracting entropy from our loss, we encourage our distribution to have higher entropy. We want higher entropy because higher entropy leads to our robot exploring new actions.

$$
L_{\mathrm{total}}=L_{\mathrm{actor}}+c_vL_{\mathrm{critic}}-c_eH
$$

### Update

Once we have our loss, we want to minimize it by changing our parameters, but to do that we need to know how each of our parameters contribute to the loss.

Here are the parameters are loss is acting on:

$$
\theta=\begin{bmatrix}W\\b\\\sigma\end{bmatrix}
$$

Our weight matrices, biases, and the standard deviations of our Gaussian.

We can take the loss’s gradient using the chain rule to figure out how the parameters affect the loss. The algorithm that does this is called back propagation. By propagating backward through our two neural networks, we can find their gradients.

For the actor:

$$
\nabla_\theta L_{\mathrm{total}}=\nabla_\theta L_{\mathrm{actor}}-c_e\nabla_\theta H
$$

For the critic:

$$
\nabla_\phi L_{\mathrm{total}}=c_v\nabla_\phi L_{\mathrm{critic}}
$$

The gradient tells us what direction to move our parameters in to maximally increase the loss. We want to decrease the loss, so our goal is to walk in the opposite direction. We usually call this “gradient descent”:

$$
\theta_{\mathrm{new}}=\theta_{\mathrm{old}}-\eta\nabla_\theta L
$$

Where $\eta$ is our learning rate.

However, instead of using pure gradient descent we’ll use the Adam Optimizer which uses a more sophisticated version of gradient descent that we won’t get into much here.

## Training

There were a few interesting results during training. The weights of the rewards did have to be tweaked, so we didn’t end up with exactly what we had in Part 1. Here’s the specifics:

We trained on 920 PPO iterations which took 28.4 minutes. On the first run we ended up with some promising results.

![Training results table](/images/RL2/resultstable.png)

(Note: I was originally suspicious that the fall rate was 1.7% on an untrained robot, but it turned out most of the robots were placed in starting positions and just stood still.)

When we looked at the robot’s walk, though, it had one major problem: it looks creepy.

<video src="/images/RL2/creepywalk.mp4" autoplay loop muted playsinline aria-label="Sliding quadruped" style="width: 80%; display: block; margin: 20px auto;"></video>

It wasn’t lifting its legs. It turns out it had the easiest time moving by sliding and the reward for picking up and putting down its legs wasn’t high enough to dissuade it.

So we added a penalty for sliding:

$$
r_{\mathrm{slide}}=-0.25\sum_{i=1}^{4}1_{i,\mathrm{contact}}\|v_{i,xy}\|
$$

Basically the robot gets penalized when its feet are touching the ground and its moving horizontally.

Thankfully this worked!

<video src="/images/RL2/regwalk.mp4" autoplay loop muted playsinline aria-label="Walking quadruped" style="width: 80%; display: block; margin: 20px auto;"></video>

Run, Forest, run!
