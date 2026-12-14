---
id: doc-3
title: 'Product brief: cooking-challenge'
type: specification
created_date: '2026-12-11T14:44:02Z'
updated_date: '2026-12-14T09:20:46Z'
---
Source: the Product Owner's description of 11 December 2026, plus their answers to the open questions the same day, and their answers to three later questions on 14 December 2026. This is a starting point; the application will be improved and extended later.

## Idea

One person sets a cooking challenge for another. The creator picks which ingredients each course must be cooked with and sends a link. The recipient's challenge is to cook those courses with exactly those ingredients.

## Shape of the application

A web application, designed phone-first: the recipient will most likely open the link on a phone, so the phone is where the layout starts. It is not a phone-only layout though: it has to look right and stay usable on every screen size, from the smallest phone to a wide desktop, which is written down as the viewport set in doc-4.

The interface is available in English, German, French and Italian. The user picks one language, and the whole interface is translated; this is built in from the start rather than added later.

## How it works

1. The creator opens the application. No account and no sign-in are needed: anyone can create a challenge.
2. The creator creates a challenge and adds courses, naming each one, for example "apero", "main dish" or "dessert". A challenge has between 1 and 10 courses.
3. The challenge offers a large set of ingredients, grouped by category such as vegetables and fruits. The creator picks 1 to 5 ingredients for each course from that list, or adds ingredients of their own that are not on it.
4. The same ingredient may be used in more than one course.
5. When the challenge is finished, the creator sends a link to somebody. Sending the link freezes the challenge: it can no longer be changed, so the recipient always sees exactly the challenge the creator sent.
6. The recipient opens the link and gets a read-only view of the challenge. The link works for anyone who has it, and it does not expire.

## Decisions

Answered by the Product Owner on 11 December 2026.

- **Is this a web application, and must it work well on a phone?** Yes. It is a web application and it must work well on a phone: the interface is designed phone-first and also works on desktop.
- **Where do the ingredients come from: a fixed list shipped with the application, or can the creator add their own?** A fixed list ships with the application, and the creator can also add their own ingredients.
- **Does the creator need an account, or can anyone create a challenge without signing in?** No account is needed. Anyone can create a challenge and send the link without signing in.
- **Can a challenge be changed after the link has been sent?** No. Once the challenge is finished and the link is sent, it is frozen; the recipient always sees the version the creator sent.
- **Who can open the link: anyone who has it, or only the intended recipient? Does it expire?** Anyone who has the link can open it, and the link does not expire.
- **Is there a minimum or maximum number of courses per challenge?** A challenge has at least 1 course and at most 10 courses.
- **May the same ingredient be used in more than one course?** Yes. The creator can pick the same ingredient for several courses.
- **Which language or languages should the interface use?** English, German, French and Italian. The user picks one, so the interface needs a translation layer from the start.

Answered by the Product Owner on 14 December 2026.

- **What is the application called?** Cooking challenge: the name shown in the header of every screen.
- **How does the interface address the user in German, French and Italian?** Informally: du, tu, tu. English has no distinction.
- **Is there a maximum length for course names and custom ingredient names?** No. Neither kind of name is capped.
