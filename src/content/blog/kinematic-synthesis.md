---
title: 'Designing Four Bar linkages'
description: 'What in tarnation is a four bar linkage and why are they taking over the world???'
pubDate: 'Dec 7 2026'
category: robotics
tags: ['mechanics', 'CAD']
placeholder: false
draft: true
---
# Designing Four Bar Linkages
Lately I've been trying to build my dad the Butter Robot from Rick and Morty. For those who don't know what that is, it's a robot that has an existential crisis because its sole life purpose is to pass butter. Here's what it looks like:

![](/images/4bar/butter_robot.jpg)

I ran into an issue here where I need motion both on the shoulder and elbow of the thing, but motors are pretty big, and a motor is definitely not fitting in the elbow. 

In this case what I need is one motor that drives a chain of joints to make it look like the robots arms are moving independently.

Getting interesting shapes like this is where the four bar linkage shines. Here's what I did:

<video src="/images/4bar/IMG_3772.mp4" autoplay loop muted playsinline style="width: 80%; display: block; margin: 20px auto;"></video>

I built my four bar mainly through guess and check which is not at all efficient. So, let's learn together how in the world you actually build out a four bar. 
![](/images/4bar/drawing.svg)

A four bar linkage usually has a ground link, which doesn't move, a crank, which does move the whole bar, a coupler which couples the crank and follower together, and a follower link. 

Our goal is to get a few positions from our linkage, so in that case we define what positions we want one of our three non grounded linkages in. For the butter robot, I specifically care about the position of the coupler.