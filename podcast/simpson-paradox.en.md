# Podcast · Simpson's paradox · English · draft 1

**Hosts.** ALEX (library voice Lowell): runs the show, sets the puzzle, knows the answer, loves the stories, a bit dry. OLIA (stock voice): answers, quick, confident, trusts her gut and laughs at herself. Both are smart, and each one slips once.

**Goal.** A listener at the wheel doesn't have to work: they laugh and argue along with the hosts. They come away with three ideas: an overall rate depends on who got which cases; before comparing, ask whether the groups are alike; split by what was there before the decision, never by what came after it.

**Format.** About 9 minutes. Tags like [laughs] or [pause] are emotions for ElevenLabs v3 and are not read aloud. Numbers are written as words. Few numbers on purpose: by ear, one story sticks, a table doesn't.

---

ALEX: Picture a treatment that works better on easy cases. And better on hard cases. And worse overall.

OLIA: That's not a thing.

ALEX: It is. And nobody faked the numbers.

OLIA: [laughs] Then somebody can't add.

ALEX: This is Math Paradoxes, where we talk about puzzles your gut gets confidently wrong. I'm Alex, and with me is Olia. Today: kidney stones.

OLIA: Oh. Lovely topic for a drive.

ALEX: I promise it won't hurt. So. Nineteen eighty-six, a British study. Two ways to treat kidney stones. Treatment A: open surgery. Treatment B: percutaneous surgery, which means going in through a small puncture.

OLIA: I already like the puncture better.

ALEX: Each treatment was given to three hundred and fifty patients. Treatment A worked in seventy-eight percent of cases. Treatment B in eighty-three.

OLIA: That's it?

ALEX: That's it. You're the patient, you've got a stone. Which one do you pick? Or do you say that's not enough to go on?

OLIA: This one's easy.

ALEX: Hold on. You're not the only patient here: everyone listening is in the queue too. A, B, or "not enough data"? Make your call. [pause] Three… two… one.

OLIA: B. Eighty-three beats seventy-eight. Plus a tiny puncture instead of a big cut. I'm not even thinking about it.

ALEX: Great. Now I'll split those same patients into two groups: small stones and large stones.

OLIA: Go.

ALEX: Small stones. Who wins?

OLIA: B, obviously.

ALEX: A. Open surgery wins by about six points.

OLIA: Hmm. Okay, fine, it happens. But on large stones it's definitely B.

ALEX: On large stones, A again. By about four points.

OLIA: [pause] Wait. A is better on small stones. A is better on large stones. There are no other stones. And overall A is worse?

ALEX: Overall it's worse. Same patients, same numbers.

OLIA: Alex, that's just impossible. If I'm better in every group, I'm better in all of them put together. That's arithmetic!

ALEX: [laughs] That's not arithmetic. That's intuition doing a very convincing impression of arithmetic. Let me show you two doctors.

OLIA: Show me.

ALEX: The first doctor only takes easy cases and cures ninety percent. The second only takes hard cases and cures seventy. Who's the better doctor?

OLIA: The first. Ninety, come on… [pause] No, wait. I don't know. The second one took all the nightmares.

ALEX: Exactly. Maybe the second one's a genius, and the first would fall apart on a hard case.

OLIA: So comparing them head to head isn't fair. They had different patients.

ALEX: Now let's look at which patients each treatment got. Open surgery: about three quarters of its patients had large stones.

OLIA: Uh-huh.

ALEX: The puncture: about three quarters of its patients had small ones.

OLIA: [sighs] So A got the hard ones and B got the easy ones.

ALEX: That's it. Doctors chose open surgery more often when the stone was large. And a large stone is hard to treat, whatever you do.

OLIA: Right, let me put this together. A's overall number is mostly its result on large stones, because three quarters of its patients had those. Pulled up a little by the small ones, but only a little. And B's overall number is mostly its result on small stones. The easy ones. Dragged down a little by the large ones.

ALEX: Right.

OLIA: So "eighty-three versus seventy-eight" is really B on easy cases against A on hard cases. [laughs] Of course B wins! I'd win too if they only gave me the small stones.

ALEX: [laughs] You just explained Simpson's paradox.

OLIA: And I'd already be on the table, getting the puncture. Confidently.

ALEX: You're in good company. Stone size is doing two jobs here: it affects which treatment you get, and it affects whether it works. Statisticians call a variable like that a confounder.

OLIA: A confounder. Sounds like a Bond villain.

ALEX: And it behaves like one. Now the check. Give both treatments the same mix of patients, the same share of small and large stones. And A wins. A fair comparison, and the paradox is gone.

OLIA: Okay. So the lesson: the overall number lies, look at the groups.

ALEX: Yep. If there's a breakdown by group, trust the groups. Always.

OLIA: Always? Really always?

ALEX: What?

OLIA: The stone size was there before the surgery. What if the groups are made after the treatment? Say, a drug lowers blood pressure. And you split patients by their blood pressure after taking it.

ALEX: [pause] Hmm.

OLIA: Then I'm splitting people by the very thing the drug did. I'm hiding its effect inside the groups.

ALEX: [sighs] You're right. If the variable is itself a result of the treatment, you shouldn't split by it. Then it's the overall number that's right.

OLIA: The villain nearly recruited the host.

ALEX: [laughs] Nearly. Good thing you're on duty. And honestly, that's the most important part. The data alone don't tell you which table to trust. What causes what decides it. The villain has to show up before the treatment, not after.

OLIA: Okay, but does this happen outside textbooks?

ALEX: All the time. Nineteen seventy-three, the University of California, Berkeley, graduate admissions. Overall, forty-four percent of the men who applied got in. Thirty-five percent of the women.

OLIA: Well, that's clear. Discrimination.

ALEX: That's what it looked like. Then they went through the data department by department. And found no bias against women. Among the six largest departments, four actually admitted women more often than men.

OLIA: [pause] Let me guess. The women applied where it's harder to get in.

ALEX: Bang on. In those six departments, more than nine out of ten applications from women went to the four that admitted few people. For men, it was less than half.

OLIA: So it's my two doctors again. Applicants instead of doctors, and tough departments instead of big stones.

ALEX: The same two doctors. The paper came out in the journal Science in nineteen seventy-five, and Berkeley has been in every textbook since.

OLIA: And in business?

ALEX: A favourite trap in A/B tests. A new variant is launched carefully: on day one it gets one percent of the traffic, later half. And different days of the week sell differently.

OLIA: So the variant can win every single day…

ALEX: …and lose over the whole test. Because most of its visitors landed on the weak days. Microsoft's experimentation team put this on its list of seven common pitfalls of online experiments.

OLIA: So it's not exotic at all. It's a regular Tuesday.

ALEX: A regular Tuesday. The moment the mix changes, customers, countries, days, the overall number starts telling you about the mix, not about the quality.

OLIA: By the way, who's Simpson? Not the cartoon one?

ALEX: [laughs] No. Edward Simpson, a British statistician. He described the effect in nineteen fifty-one. Although Karl Pearson and Udny Yule gave similar examples even earlier, around the turn of the twentieth century.

OLIA: So Simpson's paradox wasn't discovered by Simpson.

ALEX: A classic of the genre.

OLIA: Let's take turns: one point me, one point you. One: a treatment can be better in every group and worse overall. Nobody made a mistake.

ALEX: Two: the overall rate depends on who got which cases. Whoever gets the small stones gets the nice numbers.

OLIA: Three: before you compare, ask whether the patients were alike. Or the applicants. Or the days of the test.

ALEX: And four, which you said today, not me: only split by what was there before the treatment. Never by what the treatment itself changed.

OLIA: And with that, my shift is over.

ALEX: And a bonus for baseball fans. Two players, Derek Jeter and David Justice. Justice had the better batting average in nineteen ninety-five. And the better one in ninety-six too.

OLIA: And over the two years together, Jeter's better.

ALEX: [laughs] Nothing surprises you anymore.

OLIA: Because Jeter's weak year was probably short and his strong year was long.

ALEX: Exactly. In ninety-five he only came up to bat forty-eight times. In his strong ninety-six, almost six hundred. Justice had it the other way round.

OLIA: These stones follow me everywhere.

ALEX: On the site there's a table with sliders where you can break the paradox or build your own. Plus the real Berkeley data, and COVID numbers where age plays the part of stone size. The link is in the description.

OLIA: From now on, every time someone shows me one shiny overall number, I'm asking: and by stone size?

ALEX: Even at the coffee shop?

OLIA: Especially at the coffee shop. [laughs]

ALEX: [laughs] Then see you next episode. And may all your stones be small.
