---
title: 'How Robot Dogs Learn to Walk: The Math of RL (Part 1)'
description: 'Observations, actions, reward design, Markov decision processes and stochastic policies: the math behind teaching a quadruped to walk with reinforcement learning, before any code.'
pubDate: 'Oct 20 2026'
category: robotics
tags: ['RL', 'simulation']
placeholder: false
---
# Training Quadrupeds with RL (Part 1)

SAVANNA CAMPBELL

OCT 20, 2026

I saw a post on YikYak the other day about “solving hobbies with agentic AI” and it cracked me up, so we’re going to solve my hobby with AI.

Over the course of two articles we’ll use reinforcement learning to get a quadruped to walk around.

Before the days of AI, to get a robot to balance, you had to have a significant understanding of your system. This means knowing your system dynamics, setting up a control law, defining an optimization problem. While doing these things can be great for systems where you need extreme precision and want to know exactly how your robot will respond to stimuli, it’s not so great when you don’t know your model very well.

Thankfully, reinforcement learning can save the day.

Similar to a control algorithm, at a high level, RL works like this:

![RL loop diagram](/images/RL1/boxchart.png)

The first thing our robot needs to do is see the world around it. Then we use a neural network to decide some action to take. After completing this action, we get some feedback, learn from it, and repeat the process.

## Observe

"I can see!” - Blindness, José Saramago

Okay let’s get this thing some eyes. We’re going to define our observations as a vector containing everything the robot will know before making its next action. We’re going to pull the observation vector from the paper Learning to Walk in Minutes Using Massively Parallel Deep Reinforcement Learning.

They define their observation vector as containing “base linear and angular velocities, measurement of the gravity vector, joint positions and velocities, the previous actions selected by the policy, and finally, 108 measurements of the terrain sampled from a grid around the robot’s base.”

In vector form:

$$
o_t=\begin{bmatrix}s_v v_t^b & \text{base velocity vector}\\s_\omega\omega_t^b & \text{base angular velocity}\\g_t^b & \text{gravity vector}\\S_c c_t & \text{commanded velocity}\\s_q(q_t-q^{\mathrm{default}})&\text{joint position}\\s_{\dot q}\dot q_t&\text{joint velocity}\\a_{t-1}&\text{previous action}\\s_h h_t&\text{terrain heights}\end{bmatrix}
$$

The s terms are fixed weights, primarily used to normalize each value given that they have different units. This gives us a 156 dimension observation vector. Note that the commanded velocity accounts for commanded x velocity, y velocity, and yaw rate.

## Act

Now we should address the elephant in the room: what is this neural network even outputting?

In the case of the quadruped we’re able to move 3 motors per leg. For four legs, that gives us 12 actuators. These are visible below:

![Quadruped and leg actuators](/images/RL1/actuators.png)

Since we want our neural network to teach the robot how to walk, we’re going to have it output target joint position, resulting in 12 joint positions total.

## Side Quest:

Skip if you aren’t interested, but we’re going to move the legs to these desired positions through a PD (Proportional Derivative) controller.

A generic PD controller is basically a spring:

$$
\tau=K_p(q^{\mathrm{target}}-q)-K_d\dot q
$$

We’ve got a stiffness constant Kp that decides how much restoring force we want to give the joint based on how displaced it is from where we want it to be. Then we have a damping constant, Kd, that wants to resist motion — the faster the joint moves, the more it opposes its motion.

The specific version of the PD controller we use is

$$
\tau_j=K_{p,j}(q_j^{\mathrm{default}}+sa_j-q_j)-K_{d,j}\dot q_j
$$

Kp,j and Kd,j are our gains, which we get to tune (if you ever hear an electrical engineer moan and groan about tuning a PD controller, this is what they’re talking about). Then

$$
q^{\mathrm{target}}=q^{\mathrm{default}}+sa
$$

basically the neural net is going to produce an action called a (and we can scale by some s to determine spread of our model’s early exploration) which is the difference between the joint’s default position and where we want the joint to be. Using that we can get a target position, which gets us back to our original PD controller.

Great awesome now we know what we can change.

## Feedback

This is where we put on our master manipulator hats and Pavlov our robot into doing what we want. We’re going to do this with a reward defined as follows:

$$
r_t=\sum_{i=1}^{9}\omega_i r_i(t)
$$

we have a weighted sum that goes through a reward function and outputs a reward for that timestep.

Here are our rewards and weights. Keep in mind the weights are decided through empirical tuning that we’re going to skip by taking them from a paper:

1. Linear velocity tracking

We want the velocity we command to equal the velocity the robot is moving at, so we’ll reward it based on how close its velocity is to our commanded velocity. Our specific reward function is

$$
r_1=e^{-\frac{\|v^*_{b,xy}-v_{b,xy}\|^2}{0.25}}
$$

We’re tracking the x and y velocities of the base. By exponentiating our reward, we get a number between 0 and 1, where the greater the reward is, the closer it is to our goal velocity. 0.25 is a hyperparameter selected empirically based on how much we want to reward the system for error.

weight: 1dt

2. Angular velocity tracking

The reasoning for this is the same as the reasoning for 1. Here’s the exact function:

$$
r_2=e^{-\frac{\|\omega^*_{b,z}-\omega_{b,z}\|^2}{0.25}}
$$

In this case we’re tracking yaw rate.

weight: 0.5dt

3. Linear velocity penalty

Here the goal is that we don’t want the robot wobbling up and down on the z axis.

$$
r_3(t)=-v_{b,z}^2
$$

We want a heavy penalty for movement in the z direction, explaining the square term.

weight: 4dt (I guess they really didn’t like this guy jumping)

4. Angular velocity penalty

While we want our robot’s yaw to change, we don’t want changes in its pitch or roll, so similar to 3 we define our reward function as

$$
r_4(t)=-(\omega_{b,x}^2+\omega_{b,y}^2)
$$

weight: 0.05dt

5. Joint motion

While our goal is to walk, we actually want the least amount of joint movement to achieve this in order to move smoothly without jitter. Because of this, we’ll penalize joint velocities and accelerations based on their magnitude.

$$
r_5(t)=-\|\ddot q_j\|^2-\|\dot q_j\|^2
$$

weight: 0.001dt (this can’t be too high since we still need the joints to move to walk)

6. Joint torques

Similar to 5, lower torque magnitude results in less unnecessary movement:

$$
r_6(t)=-\|\tau_j\|^2
$$

weight: 0.00002dt (small for the same reason as 5)

7. Action rate

We don’t want target joint positions to change too rapidly for the same reason as 5 and 6, so we’ll penalize for that directly

$$
r_7(t)=-\|a_t-a_{t-1}\|^2
$$

weight: 0.25dt

8. Collisions

Then we want to penalize for unintended collisions (body with ground, knees with ground), virtually every contact other than feet with ground:

$$
r_8(t)=-n_{\mathrm{collision}}
$$

weight: 0.001dt

9. Feet air time

To have nicer looking movement, the authors of the paper we’re implementing wanted to reward longer footsteps. In their work they have a reward system that starts accumulating time when a foot lifts off the ground, then when the foot reaches the ground again, there’s a reward applied based on this equation:

$$
r_9(t)=\sum_{f=0}^{4}(t_{\mathrm{air},f}-0.5)
$$

This function’s a little nifty because it doesn’t reward every timestep, only when a foot lands back onto the ground.

weight: 2dt

Alright we’ve defined what the robot will see, what actions it can take, and how we’ll reward it. Very cool. Gosh I really hope there aren’t any super apparent problems—

## Hold up

Say we want a reasonably high velocity. Our robot is going to want to maximize rewards and just throw itself forwards to reach that velocity, isn’t it? How do we get our robot to care about what happens next? How do we get the robot to forgo immediate rewards to maximize accumulated rewards?

Instead of evaluating singular actions, we need to evaluate them in sequences. This problem is described by a Markov Decision Process.

$$
M(S,A,P,r,\gamma,\rho_0)
$$

A Markov Decision Process is a tuple holding

- a state space

- an action space

- a transition dynamics probability distribution

  - this has to satisfy the Markov Property, meaning given a current state and action, the next state distribution doesn’t depend on any earlier states

- a reward function

- a discount factor

- a start-state distribution

Okay that’s a lot. Let me break that down for you.

![breakdancing](/images/RL1/breakdance.jpg)

A Markov Decision Process (MDP) lets you come up with trajectories.

Trajectories are sequences of state action pairs:

$$
\tau=(s_0,a_0,s_1,a_1,\ldots)
$$

A state is the parts of the robot we’re recording. This may be different from what the robot is observing. Here’s the state vector we’ll be using:

$$
s=\begin{bmatrix}p_b&\text{base position}\\Q_b&\text{base orientation}\\v_b&\text{base linear velocity}\\\omega_b&\text{base angular velocity}\\q_j&\text{joint positions}\\\dot q_j&\text{joint velocities}\end{bmatrix}
$$

Once our neural net chooses an action, the robot’s state changes, and the next state is recorded in the trajectory. We get the next state by sampling P:

$$
s_{t+1}\sim P(\cdot\mid s_t,a_t)
$$

P is a probability distribution of potential state outcomes given a certain action and the current state. This is something that gets taken care of us by the simulator.

Keep in mind, when we first start a trajectory, we’ll have to decide how the robot will be set up. We can do this by sampling s0 from a start-state distribution , which is a probability distribution describing the possible states the robot could start in.

$$
s_0\sim\rho_0
$$

Once we have a trajectory, we need to evaluate its rewards.

$$
R(\tau)=\sum_{t=0}^{\infty}\gamma^t r_t
$$

This is called an infinite-horizon discounted return. Basically, we’re adding up returns weighted by gamma. The gamma term allows us to weigh rewards at the beginning of the run more than rewards at the end, because a sooner benefit is better than a later benefit, or as quoted in OpenAi spinning up, “cash now is better than cash later.”

Epic, we can evaluate trajectories and how much they’re worth. Now we’ve been talking about these actions for ages, how do we decide what actions to take?

## Learn

Hold onto your bootstraps because this one’s a doozy.

In RL, all our actions are going to be selected by this thing called a policy. Now if you remember from earlier, our action space is composed of joint placements, which are real valued vectors, meaning we have a continuous action space. That being the case, we’re going to develop a stochastic policy:

$$
a_t\sim\pi_\theta(\cdot\mid o_t)
$$

This equation means that at every timestep t our robot will perform an action at sampled from a policy π with parameters θ where ⋅ are our possible actions and o our robot’s observations at that time.

Let me explain what that means.

For the robot to choose what action it wants to do, it takes in what’s currently happening, then applies some rule to choose its next actions. This rule is called a policy.

The rule can’t always result in the same output though, because we want our robot to try new things. It has to have some play. Meaning instead of some action always being chosen, there’s a distribution of actions that can be chosen and we choose an action from that distribution randomly.

Since we’re working in a continuous action space, we’re going to use something called a diagonal Gaussian policy, meaning we’re looking at a multivariate Gaussian distribution.

![Bivariate Gaussian distribution](/images/RL1/multivariate.png)

Here’s an example of a multivariate (bivariate) Gaussian distribution scaled up for viewing.

Typically a multivariate Gaussian distribution is described by a “mean vector” which holds the mean of each of its random variables and a “covariance matrix” which is a measure of how much variables vary together. However, a diagonal multivariate Gaussian zeros out every element not on the diagonal of the covariate matrix. This means 2 things. The first is that you can represent the covariance matrix as a vector, and the second is that every element in the vector is just going to be the variances of each random variable.

HOWEVER

When we represent the covariance matrix, we actually aren’t just going to use the standard deviations. We’re going to use the log standard deviations. The reason for this is because standard deviations must be positive, while log standard deviations can take on any value on the real line. This made sense to me when I looked at it this way

$$
\sigma=e^{\log(\sigma)}
$$

By setting the log instead, our standard deviation will always be positive, and we don’t have to enforce that constraint directly.

When we sample we then use this equation:

$$
a=\mu_\theta(s)+\sigma_\theta(s)\odot z
$$

where mu is our mean action, sigma is our standard deviation, and z is a noise vector from a spherical Gaussian.

Once we have a policy that tells us how we can get actions, it turns out we can describe the probability of generating specific trajectories using a probability distribution:

$$
P(\tau\mid\pi_\theta)=\rho_0(s_0)\prod_{t=0}^{T-1}P(s_{t+1}\mid s_t,a_t)\pi_\theta(a_t\mid s_t)
$$

So we multiply the probability of our starting state by the probability of choosing each action and then multiply that by the probability of achieving each state given that action. Word salad right there.

Our goal is to achieve the policy with the best trajectories. We thus can quantify how good our policy is using the expected return:

$$
J(\theta)=E_{\tau\sim p_\theta(\tau)}[R(\tau)]
$$

Of course, we can’t sum the expected return of infinite trajectory possibilities, so we use a Monte Carlo simulation and then sum them like this

$$
\widehat{J(\theta)}=\frac1N\sum_{i=1}^N R(\tau_i)
$$

So coming up with the best policy is the same as solving this equation:

$$
\theta^*=\arg\max_\theta J(\theta)
$$

Now some great mathematicians did some magical math and decided the best way to do this is with a policy gradient:

$$
\nabla_\theta J(\theta)=E[R(\tau)\sum_t\nabla_\theta\log\pi_\theta(a_t\mid s_t)]
$$

The novelty of this equation is that if we performed regular gradient ascent, we’d have to differentiate through the physics of the simulator, but this way we can just use Monte Carlo and some easy automatic differentiation to estimate our gradient. Now I personally have no idea why “differentiating through the physics of a simulator” is difficult, so we’ll have a follow up article at some point talking about differentiable simulations. But for now we’re just going to assume it’s hard because it sounds hard.

Now that we know how we’re going to take steps, let’s go over the rest of the optimizer algorithm. We’re going to be using Proximal Policy Optimization (PPO). The goal here is that we don’t want our policies to change too drastically between updates. We achieve this by defining a probability ratio:

$$
r_t(\theta)=\frac{\pi_\theta(a_t\mid s_t)}{\pi_{\theta_{\mathrm{old}}}(a_t\mid s_t)}
$$

This ratio defines how likely an action is in the new policy compared to the old policy. We then assign that action an advantage A depending on how much better or worse it performed than expected. Usually the advantage informs how much the policy will increase the likelihood of that action occurring.

PPO’s contribution is that they introduced clipping. All clipping does is it defines a clipping range that’s an acceptable range of ratios. If a sample’s ratio falls outside of this interval in a way consistent with its advantage (too large would be consistent with a positive advantage and too small would be consistent with a negative advantage), the sample stops contributing to the policy gradient until its ratio falls back into range.

We’re not going to go too far into PPO for this because PPO could honestly be a standalone article.

Since this article is getting kind of long, we’re going to cover the implementation of this using Isaac Sim in the next one.
