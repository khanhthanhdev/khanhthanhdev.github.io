---
layout: post
title: "a small thing: I gave blood, and learned I'm O positive"
date: 2026-12-02 00:00:00 +0700
description: a short reflection on donating blood for the first time, finding out my blood type is O Rh+, and three small animations that explain how blood types work and who can give to whom
tags: reflection life interactive
categories: reflection
toc:
  sidebar: left
css:
  - /assets/css/screen-works.css
  - /assets/css/blood.css
js:
  - /assets/js/screen-works.js
  - /assets/js/blood.js
---

Since I was a kid, I have been curious about my blood type, but I never had the chance to get tested or to read about it properly. My dad told me our family is type O. In biology class I learned that type O red cells can be given to most of the other common types, but a type O person can only receive type O back.

On 29 November 2026 I finally gave blood for the first time. The National Institute of Hematology and Blood Transfusion sent me my screening results afterwards, and they confirmed it: **ABO type O, Rh D(+)**, so I'm **O positive**.

{% include figure.liquid path="assets/img/blood/donation-result.png" class="img-fluid rounded z-depth-1" zoomable=true caption="The screening result from the Institute: ABO group O, Rh D(+). Type O is about 45% of people in Vietnam, and Rh D(+) about 99.7%." %}

Giving blood is a small and noble act. One donation costs me very little, yet it adds a little to the chance that a critically ill patient gets saved. Below are a few small animations on what the letters actually mean.

## What the letters mean

Your blood type is decided by **antigens**: markers on the surface of your red blood cells.

- **A** and **B** are two sugar markers. You can have A, B, both (AB) or neither (O).
- **Rh** (the "positive" or "negative") is a protein. If you have it you're Rh+, if not, Rh−.

The twist: your plasma carries **antibodies** against the markers you _don't_ have. If you're type A, you make anti-B. If you're O, you have neither marker, so you make both anti-A and anti-B. Toggle the markers below.

<figure class="sw-fig">
<div class="blood-figure" data-blood-figure="cell"><p class="blood-placeholder">Loading figure…</p></div>
<figcaption class="blood-caption">Figure 1. Switch the antigens on the red cell. The antibodies floating in the plasma are always the ones that would attack the antigens you lack.</figcaption>
</figure>

## Who can give to whom

Antibodies are the whole reason matching matters. A recipient's antibodies attack any donor cell that carries a marker the recipient lacks. So a donor is safe for a recipient only when the donor's red cells have **no marker the recipient doesn't have**.

Type O has no A or B marker at all, which is why O is the famous "universal" red-cell donor (O negative most of all; O positive can go to any Rh+ patient). Pick a recipient and watch who can give.

<figure class="sw-fig">
<div class="blood-figure" data-blood-figure="match"><p class="blood-placeholder">Loading figure…</p></div>
<figcaption class="blood-caption">Figure 2. Choose who receives. Green types can safely donate red cells to them. Try O+ to see where my blood can go.</figcaption>
</figure>

## What happens with a wrong match

If a mismatched cell enters the body, the antibodies grab onto it and stick the cells together. This is called **agglutination**, and it blocks small vessels. Pick a donor and a recipient and press play.

<figure class="sw-fig">
<div class="blood-figure" data-blood-figure="clump"><p class="blood-placeholder">Loading figure…</p></div>
<figcaption class="blood-caption">Figure 3. A compatible transfusion keeps the cells moving freely. An incompatible one makes them clump.</figcaption>
</figure>

## What I took away

- I finally know my blood type, after being curious about it since childhood.
- Giving blood is quick, safe and free for me, but it can matter a lot to someone else.
- I'll go again when I'm allowed to. If you're healthy and have never done it, consider this the nudge.
