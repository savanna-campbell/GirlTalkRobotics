---
title: 'MuJoCo for Beginners: How It Works and a First Python Sim'
description: 'What makes MuJoCo different (generalized coordinates and optimization-based contact), how MJCF models work, and a minimal Python loop that simulates a Unitree Go2 from MuJoCo Menagerie.'
pubDate: 'Oct 18 2026'
category: mathematics
tags: ['simulation', 'optimization']
placeholder: false
---
# Learn with Me: MuJoCo Edition
Savanna Campbell
Oct 18, 2026

The guys love her and the girls want to be her. Who am I talking about? MuJoCo. (AKA: Multi-Joint dynamics with Contact)

![](/images/psd_matrices/mujocowoman.png)

Being a blog partially about control theory, we need a way to test our control algorithms. Roboticists, being the smart individuals they are, won’t let us just throw random untested algorithms onto their multi-thousand dollar robots. The workaround to this is to use a ✨️simulator✨️. For all intents and purposes, we’re going to use MuJoCo. So in this article I’m going to

1. explain the internal benefits of MuJoCo

2. go over how joints, robots, and environments are loaded into the simulator

3. cover the simulator loop to get a basic sim up and running

Then once we’re all on the same page, in the next article we’ll be comparing some controls algorithms using the software.

## What makes MuJoCo so special? What’s its X Factor?

MuJoCo is specifically useful for modeling physics in complex multi-jointed systems. The reason it was so novel on publication was because it combined two core ideas: generalized coordinates and optimization-based contact dynamics.

### Generalized Coordinates

So classical physics systems use these things called Cartesian Coordinates to represent objects in space, meaning they represent objects in terms of the x-y-z axis. This representation is useful for physics engines because you typically want every object to know its place in space.

However, when we’re dealing with a linkage of joints, knowing the Cartesian coordinates of every part of our robot is less important. Why? You might ask. Well, let’s look at our robotic equations of motion:

$$
M(q)\ddot q + C(q,\dot q)\dot q + g(q) = \tau
$$

Our q vector for a fixed base arm will look something like this:

$$
q = \begin{bmatrix}\theta_1\\ .\\ .\\ .\\ \theta_n\end{bmatrix}
$$

where each theta represents a joint’s angle relative to the previous joint. [Small note: q won’t always only be joint angles, q is better thought of as a collection of free variables.]

![](/images/psd_matrices/linkages.png)

In robotics, we deal with linkages like this a lot, where the end of each joint must be constrained by its length and the joint behind it. It’s a lot simpler numerically to automatically satisfy these constraints by using a generalized coordinate system.

Wikipedia defines generalized coordinates as “a set of parameters used to represent the configuration of a system in a configuration space.” Which is a lot of jargon. Basically a configuration space is every physically allowable configuration your robot can exist in, so by choosing your “coordinates”, you’re defining a specific configuration. The reason this is so cool is due to already being in a configuration space, all of your kinematic constraints from the joints and rigid links in an open chain robot are already satisfied, meaning you can avoid numerically enforcing your constraints. Since our laptops have finite precision and are inclined to making numerical errors, avoiding numerical computation saves us some massive headaches in numerical integration errors.

Pretty sick innit? But the fun doesn’t stop there.

### Optimization-Based Contact Dynamics

The motivation behind a contact model is this: how do I stop my robot from falling through the floor? Somehow objects need forces applied on them from other objects.

Before MuJoCo, the physics engines usually used *linear complementarity contact models*. The idea behind linear complementarity contact models follows from an optimization problem. Once we know that two objects are touching, we need to define two things:

- $c_n$ = normal contact force (force being exerted on our object)

- $a_n$ = relative normal acceleration (acceleration change from the other object pushing our object away)

Now the complementarity condition is written out as follows:

$$
0 \leq c_n \perp a_n \geq 0
$$

Translation: $c_n, a_n$ must both be greater than or equal to zero. The product $c_n a_n = 0$. So, at least one of these must be true: $c_n = 0$ or $a_n = 0$.

Intuition: Our object can’t both be accelerating away from the other object and having the other object exert force onto it.

Unless we had something like this of course:

![](/images/psd_matrices/dragonball.png)

Anyway, the optimization problem has two equivalent formulations. We’re going to assume that we have frictionless contact for the sake of simplicity. We’ll start with the acceleration based formulation:

$$
\min_{\ddot q} \frac{1}{2}(\ddot q-q_{\mathrm{free}})^T M(q)(\ddot q-q_{\mathrm{free}})
$$

M here is our mass matrix.

This equation comes from Gauss’s principle of least constraint which says that the acceleration of our object will be the one minimizing mass weighted difference from the acceleration of our robot had it not been in contact. Then our optimization variable is constrained to physically possible accelerations given the other body restricting its movement.

Typically we aren’t solving for accelerations though, we’re solving for contact forces, so if we rewrite the equation in terms of contacts, we get this form:

$$
\min_c c^T A c + b^T c
$$

Where c is our contact forces, A tells us how our contact forces change acceleration, and b is the accelerations that would occur given no contact. See:

$$
A = JM^{-1}J^T
$$

Where J is the contact Jacobian. Basically, it translates contact forces into motion. Now if you remember from the last article, M is positive definite. Given it being positive definite, its inverse is also positive definite. So

$$
\begin{aligned} x^T Ax &= x^T JM^{-1}J^T x \\ &= (J^T x)^T M^{-1}(J^T x) \\ &\geq 0 \end{aligned}
$$

Now if $J^T$ doesn’t have full rank, there are nonzero x such that $J^T x = 0$, so $x^T A x = 0$ for nonzero x, meaning A is positive semidefinite.

Since A is positive semidefinite, while we have a convex optimization problem, it’s not strictly convex. This means all local minima are global minima, with the caveat that the global minima may not be unique.

So we get our contact forces.

The main problem with this formulation is the complementarity. I led you astray a bit earlier. When most objects touch each other, there’s a little give, meaning it’s possible to both be in contact and accelerate. MuJoCo drops strict complementarity to increase physical realism.

MuJoCo’s loss function is defined in terms of acceleration as

$$
\begin{aligned} \dot v &= \arg\min_x \|x-M^{-1}(\tau-c)\|_M^2+s(Jx-a^*) \\ &= \arg\min_x (x-q_{\mathrm{free}})^T M(x-q_{\mathrm{free}})+s(Jx-a^*) \end{aligned}
$$

The first part of our equation comes once again from Gauss’s principle. The second part however is brand new.

The second part of our function penalizes the difference between our acceleration mapped into constraint coordinates and our reference acceleration $a^*$. Effectively, we’re trying to keep the idea of complementarity, but instead of making it a constraint, we just use a relaxed version of it dependent on a reference acceleration that better models soft contacts.

$a^*$ comes from the spring damper model:

$$
a^* = -d_i(Jv)_i-k_i r_i
$$

Where d is our damping coefficient, Jv is our velocity along the constraint (J in this case is the constraint Jacobian), k is our stiffness coefficient, and r is our penetration depth. The spring damper is used because it’s a simple way to respond to constraint violations.

s is a penalty function, meaning it takes an error and outputs a cost. There are a few different ways to define s so we won’t get much into it here. Together, these make up another minimization function.

The equivalent function in terms of contact forces is

$$
\begin{aligned} f = \arg\min_{\lambda} &\ \frac{1}{2}\lambda^T(A+R)\lambda+\lambda^T(a^0-a^*) \\ &\text{subject to }\lambda\in\Omega \end{aligned}
$$

where $a^0$ is what we get after using the constraint Jacobian to map our free acceleration into constraint coordinates and R is a regularization term that makes $(A+R)$ positive definite instead of positive semidefinite, guaranteeing a unique solution. Also $\Omega$ is our set of physically possible constraint forces.

Basically all of this is to say MuJoCo allows us to relax the complementarity condition and generate a strictly convex optimization function. So, we have our soft contact solver.

Now that we know why MuJoCo is so great, let’s use it.

Disclaimer: This is a mathematical / controls blog. We’re interested in the structure of these algorithms, not necessarily the syntax behind them (AI can write that). So we aren’t going to see much actual code here.

## Modeling

To put a quadruped on the screen, we have to tell MuJoCo what a quadruped is. We can do this using MuJoCo’s modeling language: MJCF (MuJoCo XML format).

There are 4 types of things we’ll cover here: bodies, joints, geoms, and actuators.

A body is a rigid object. Think a link between two joints. That link is a body. MuJoCo uses a kinematic tree, meaning bodies are positioned relative to their parents. So when we place our first link, if our second link is a child of the first, we’ll define the second link’s position relative to the first. You can consider the body as a wrapper that will contain other information like what joints and geoms it has.

While this lets us position things relative to one another, it doesn’t say yet how anything can move. You can use joints for that. MuJoCo has four types of joints. Here we’ll state their name and what kind of motion they allow:

- hinge: rotation about an axis

- slide: translation along an axis

- ball: 3D rotation

- free: 3D rotation and 3D translation

Do you see how defining objects this way automatically satisfies constraints on their movement?

To finish out a basic object in MuJoCo we lastly have to define what it looks like. A geom holds information like what shape the body has. We can also keep other information inside a geom like the objects physical properties: mass, color, size.

Okay now say we want more than just linkages — we want to apply power to our joints. Let’s add actuators.

![](/images/psd_matrices/actuation.gif)

For the purposes of this article, we’re only going to look at motors, but keep in mind there are other types of actuators. When creating an actuator we specify which joint it’s attached to and its gear coefficient. We can also specify some other stuff like allowable control range. Then we can get the torque applied by the motor through this equation:

$$
\tau = gu
$$

Where g is our gear coefficient, tau is our torque, and u is our control. Okay cool, now we can define our environment and what’s in it.

Instead of writing our own XML file, we’re actually just going to pull one off of Google Deepmind’s Github [here](https://github.com/google-deepmind/mujoco_menagerie/tree/main/unitree_go2). You can clone the repository off of Github. We’re interested in the Go2. The go2.xml contains the XML script for the robot while the scene.xml file renders both the robot and an environment.

## What next?

Let’s look at how a basic MuJoCo simulation is run:

![](/images/psd_matrices/loadmodel.png)

So we first load in that XML file and tell MuJoCo that that’s the world we exist in. We set that as our Model. Our Model contains our parameters such as what physically exists, what are their masses, and any other constant parameter set during our simulation.

Then, we initialize our Simulation Data. Our Simulation Data contains every computed quantity during our simulation runtime which includes things like Jacobians, contact forces, and accelerations. You can change the initial conditions at this point if you’d like. You can change the initial positions and velocities using data.qpos and data.qvel.

Then we launch a viewer.

Okay here’s where the fun part comes in. We can define a control loop by taking in our computed positions as ground truth data, compute a control law to send controls to our actuators, and then update our simulation using mj_step. Once we do that, we can record our new data and update our viewer.

Since we aren’t doing controls this time, we can just make a super basic program.

```python
import mujoco
import mujoco.viewer
import numpy as np

model = mujoco.MjModel.from_xml_path("mujoco_menagerie/unitree_go2/scene.xml")
data = mujoco.MjData(model)

with mujoco.viewer.launch_passive(model, data) as viewer:
    while viewer.is_running():
        mujoco.mj_step(model, data)
        viewer.sync()
```

This one loads up and initializes our states, but shirks the control loop and instead just updates the model without any controls running. If you run this, you can see our quadruped displays on the screen and falls over!

![](/images/psd_matrices/go2standing.png)

![](/images/psd_matrices/go2fallen.png)

Epic! We got it on the screen! In the next article we’ll go over a few different control loops we can throw on this guy. Namely: MPC+WBIC, RL, and a hybrid of the two. See you then.

Side note: I intend to update this article later to add in an explanation for how friction changes when the optimization problem is changed. 
