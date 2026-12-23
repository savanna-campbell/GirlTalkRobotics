---
title: 'Kalman Filter as Linear Regression'
description: 'Derive the Kalman filter from linear regression: treat the prediction and the measurement as two noisy guesses, solve weighted least squares, and the Kalman gain falls out. Also: how tall is he really?'
pubDate: 'Dec 16 2026'
category: mathematics
tags: ['localization', 'Kalman', 'least squares']
placeholder: false
---
# Introduction

Measurements are noisy. Ask any guy their height, they'll add a few inches. But we're not dumb. Asking is one source of information, but you also have your eyes, and your 6 foot friend (ACTUALLY 6 foot) you can measure them against. By gathering information from additional sources, you can come to a true idea of what their height actually is. 

Applying this same language to robots, we collect a lot of measurements. We want to know their positions so we collect their IMU data, their LIDAR information, as much information as we can possibly get on our budget. Then, we have to culminate that into a guess. 

The Kalman Filter is how we guess. 
## Linear Regression

We can model all our measurements $y$ like this:
$$
y = Hx + v
$$
Where y is our measurement, x is the real state, and v is noise. Going back to our previous example, imagine this happened
1. You're a 5'7" man 
- x = 5'7"
2. By the laws of being a man, you give some random ass height and say you're 5'9"
- Hx = 5'9"
3. You add or subtract a little bit to seem like you aren't lying "I'm 5'9" and a quarter"
- Hx+v = 5'9"+1/4"

Now we want your real height. 

Using ordinary least squares we can ask the question "what state would give me the measurements closest to my noisy measurements?" Formulated in this equation
$$
\hat{x}=\arg\min_x ||y-Hx||_2^2
$$

We know 5'9" seems more likely than the 1/4 added (because we don't care) and we know every man linearly transforms their height according to some model. Thus you're 5'7". Awesome, you may think. But we can do better.

Remember, we have what he tells us, our eyes, and our 6 foot friend. We can add up these measurements weighted by how much we trust them. How much we trust them is measured by a covariance matrix.

So, let's call our covariance matrix R and update our equation:
$$
\hat{x}=\arg\min_x
\begin{bmatrix}
\text{friend's guess}-x\\
\text{Hinge Bio}-Hx
\end{bmatrix}^T
R^{-1}
\begin{bmatrix}
\text{friend's guess}-x\\
\text{Hinge Bio}-Hx
\end{bmatrix}
$$
All this does is it minimizes the difference between y and Hx weighted by how certain we are about the accuracy of how we got our measurement. We want to find the x that's most similar to all of these measurements considering their weights. 

Measurements compared to our 6 foot friend are more trustworthy, while our Hinge date's bio may be less trustworthy, so we should treat them differently. 

## Adding Predictions

You've given up on men and have instead become Barbie. Sick! You're entering your decentering men baddie stage. How fast is your barbie-mobile going?

Once again we have measurements. How fast do you think it's going? What does the IMU say? There's a lot of things to keep track of here. 

Now, on top of our measurements, we have a dynamical model that gives us a predicted state $\hat{x}^-_k$ that comes with its own covariance $P_k^-$. Basically, if we lived in Barbieland and everything was literally perfect, how fast would your car be moving? And then since we aren't in Barbieland, how off do we expect that to be? (If you can't tell, I watched the Barbie movie recently).

So we have two equations:
$$
\hat{x}_k^- = Ix_k +e_k \\
y_k = Hx_k+v_k
$$

With cost
$$
J(x) = (x-\hat{x}^-)^TP^{-1}(x-\hat{x}^-) + (y-Hx)^TR^{-1}(y-Hx)
$$

which is just exactly what we saw in the introduction lmao. 

Here we're going to make an assumption and assume that P and R are positive definite matrices. You can see more about these on [my blog post about positive definite matrices](/blog/positive-definite/). 

But since they're positive definite, we can use Cholesky factorization to write the matrices as a product of two lower triangular matrices so
$$
P=LL^T \\
R = MM^T
$$
So if we expand out our cost function we get
$$
\begin{aligned}
J(x)&=||L^{-1}x-L^{-1}\hat{x}^-||^2_2+||M^{-1}Hx-M^{-1}y||^2_2 \\
&= ||L^{-1}(x-\hat{x}^-)||^2_2+||M^{-1}(Hx-y)||^2_2 \\
&= \left\lVert
    \begin{bmatrix}
    L^{-1} \\
    M^{-1}H
    \end{bmatrix}x -
    \begin{bmatrix}
    L^{-1}\hat{x}^- \\
    M^{-1}y
    \end{bmatrix}
\right\rVert^2_2 \\
&= ||Ax-b||^2_2
\end{aligned}
$$

So we end up solving
$$
\arg\min_x ||Ax-b||^2_2
$$

And that, ladies and gentlemen, is our Kalman filter. 

## Kalman Gain

We can solve a least squares equation like this using the Normal Equation
$$
\begin{aligned}
\hat{x} &= (A^TA)^{-1}A^Tb\\
&= (P^{-1}+H^TR^{-1}H)^{-1}(P^{-1}\hat{x}^- + H^TR^{-1}y) \\
&=\hat{x}^- + (P^{-1}+H^T R^{-1}H)^{-1}H^TR^{-1}(y-H\hat{x}^-) 
\end{aligned}
$$
Set
$$
K = (P^{-1}+H^T R^{-1}H)^{-1}H^TR^{-1}
$$
Which we can also express as
$$
K=PH^T(HPH^T +R)^{-1}
$$

And we get 
$$
\hat{x} = \hat{x}^- + K(y-H\hat{x}^-)
$$

K is our Kalman Gain and $\hat{x}$ is our new estimate with measurements incorporated. 
