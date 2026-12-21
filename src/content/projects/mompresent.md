---
title: 'Animatronic Bag Charm'
summary: 'Bag charm based off the marumi doll to give my mom for her birthday.'
startDate: 'Dec 19 2026'
status: active
stack: ['perfboards', '3d print']
posts: []
cover: "../../assets/backofdoll.jpg"
---

My mom's birthday was a while ago and honestly I didn't get her anything. She didn't want anything other than for me to register for a marathon with her and I agreed to that (better start training). But on the day of her birthday, she asked me to build her a Mirumi doll that would flip people off. For those who don't know, a Mirumi doll is like a labubu. It's a bag charm. The cool thing about it is that it moves. For reference, here's what a Mirumi doll looks like:

![Mirumi Doll](/images/animatronic_charm/mirumi.jpeg)

A violent Mirumi doll is right up my alley, so here's my go at it. 

## Prototyping

First thing I wanted to know was how I'd get the thing to move. The doll I bought could only move on the roll axis and the pitch axis.

![Yaw Roll Pitch visualized](/images/animatronic_charm/Yaw_Axis_Corrected.svg)

Wanting to take advantage of the 2 degrees of freedom, I took inspiration from those pan tilt cameras:

![pan-tilt holder](/images/animatronic_charm/pantilt.jpg)

And built something similar in cardboard. 

<video src="/images/animatronic_charm/cardboard.MOV" autoplay loop muted playsinline aria-label="Animatronic Charm Video" style="width: 80%; display: block; margin: 20px auto;"></video>

Once I knew that worked I put it into the doll

<video src="/images/animatronic_charm/dollcardboard.MOV" autoplay loop muted playsinline aria-label="Animatronic Charm Video" style="width: 80%; display: block; margin: 20px auto;"></video>

The movement seemed pretty successful. Of course the cardboard couldn't be in the final project, so I ended up 3D printing the gimbal in plastic. I also sewed some capacitive fabric into the top of the doll's head and used a capacitive touch sensor to make the gimbal move in response to touching its head.   

<video src="/images/animatronic_charm/wireinsides.mov" autoplay loop muted playsinline aria-label="Animatronic Charm Video" style="width: 80%; display: block; margin: 20px auto;"></video>

I threw all of this into the doll, so here's an image of the back before being sewn up:

![Animatronic Back](/images/animatronic_charm/backofdoll.jpg)

Lastly here's a video of how it looks once it was closed

<video src="/images/animatronic_charm/dollmove.mov" autoplay loop muted playsinline aria-label="Animatronic Charm Video" style="width: 80%; display: block; margin: 20px auto;"></video>

Unfortunately it actually broke right before I could give it to my mom this Christmas which is most likely due to the perfboard inside having power rails made from stranded wire. Since they're stranded the rails touch and then the doll doesn't work. I'm considering either printing PCB or buying some solidcore wire to deal with the problems. Also instead of sewing and unsewing the doll, I'm just going to install a zipper

