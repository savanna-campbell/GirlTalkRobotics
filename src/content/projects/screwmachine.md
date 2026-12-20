---
title: 'Screw Machine'
summary: 'Mathematician violently raw dogs mechanical engineering capstone course.'
startDate: 'Dec 7 2026'
status: complete
cover: '../../assets/screwmachinefinal.JPG'
stack: []
posts: []
placeholder: false
---

# Introduction

Hi guys, I'm back. Sorry that took so long. Anyways let's get into it. As the semester comes to the end I want to recap a project I worked on over the course of about 3 months in a mechanical engineering class. 

To preface: I am not an engineer. I have never been an engineer. I have never taken any engineering classes. I did not take any prerequisites for this class. However, I did meet the professor at a conference once and she said I could take it because I seemed cool and awesome, so here we are. 

We were given a problem: a manufacturing company creates a specific screw type and after manufacturing needs to check for defects. Usually, they pay a person to do the checks, but they wanted to see if we could automate it, so they gave us a $500 budget. Our team was split in two subgroups: mechanical and electrical. I was responsible for all of the electrical. Here's what we did. 

First of all we wanted a smaller scope, we were a very small team, so the goal was to build something easy but to build it well. We first worked with cardboard to get an idea of how we could pick up a screw and display it to a camera:

![cardboard prototype](/images/screwmachine/cardboard.jpg)

The idea here was to have a linear actuator move a bar up and down with a grabber attached to it. Once the grabber was in contact with teh screw, the linear actuator would stop, and the grabber would rotate the screw in front of a camera. 

Once we got our hands on it and figured out how the mechanical parts would move, we moved to a drawing where we could figure out where the electronics would go, what motors we'd use, and dimensions.

![drawing](/images/screwmachine/drawing.PNG)

We didn't end up sticking with this design, but this is the process that defines how I build everything else on this blog, and this is where I learned how to design like this. 

Anyway, my mechanical engineer partner took over after this and built out a machine for it. Instead of using a grabber, we ended up using a softer material that would push onto the screw and turn it using friction. 

Once I had the machine, I built out a basic state machine for it:
![state machine](/images/screwmachine/statemachine.jpg)

And eventually built out a computer vision model, but computer vision will be better addressed in a different article, so I won't go too much into it here. On the electronics we ended up with a pretty big mess:

![bad wiring](/images/screwmachine/badwires.jpg)

Wiring is genuinely the worst thing in the world, and I ended up using WireViz to plan out all of my connections:

![Screw Machine static image](/images/screwmachine/wires.svg)

Resulting in the beautiful wiring we see here:

![Screw Machine static image](/images/screwmachine/screwmachinefinal.JPG)

I'd lik to point out the wiring harness and the labels. I learned how important labeling was here (it's SO important) because you're going to walk away from your machine for five minutes and immediately forget what connects there. If I could've done this over again though I would've used solidcore instead of stranded wire. For the connections we were making, solid core would've been a lot more reliable.

![Screw Machine static image](/images/screwmachine/mework.jpeg)

This took a decent amount of work. Here's the final video! 

<video src="/images/screwmachine/screwmachine.MOV" autoplay loop muted playsinline aria-label="Screw Machine Display Video" style="width: 80%; display: block; margin: 20px auto;"></video>

<!-- sections to add: computer vision, power system, connectors instead of soldering, perfboard dreams, how the computer vision actually stacked up, questions I bombed when the interviewer came up to us -->