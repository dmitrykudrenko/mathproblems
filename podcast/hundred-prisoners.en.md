# Podcast · The 100 prisoners problem · English · draft 1

**Hosts.** ALEX (library voice Lowell): runs the show, sets the puzzle, knows the answer, loves the stories, a bit dry. OLIA (stock voice): answers, quick, confident, trusts her gut and laughs at herself. Both are smart, and each one slips once.

**Goal.** A listener at the wheel doesn't have to work: they laugh and argue along with the hosts. They come away with three ideas: you can only multiply chances when the results are independent; a good plan doesn't raise anyone's own chance, it ties everyone's fate together; a plan only works while the other side doesn't know it.

**Format.** About 9 minutes. Tags like [laughs] or [pause] are emotions for ElevenLabs v3 and are not read aloud. Numbers are written as words.

---

ALEX: There's a puzzle that a big science YouTube channel called a riddle that seems impossible even when you know the answer.

OLIA: Even when you know it?

ALEX: Even when you know it.

OLIA: [laughs] Then I don't stand a chance.

ALEX: This is Math Paradoxes, the show about puzzles your gut gets confidently wrong. I'm Alex, and with me is Olia. Today: a prison, a hundred prisoners, and a hundred boxes.

OLIA: Cheerful.

ALEX: It might have a happy ending. Listen. A prison holds a hundred prisoners, each with a number, one to a hundred. In a separate room there are a hundred boxes with the same numbers on their lids.

OLIA: Simple so far.

ALEX: The warden puts a slip of paper with a prisoner's number into each box. Shuffled at random. Every number is in exactly one box.

OLIA: So my number's in there somewhere, I just don't know where.

ALEX: Exactly. The prisoners go into the room one by one. Each one may open fifty boxes, half of them, looking for their own number. Then they leave, and the room is put back exactly as it was.

OLIA: And if I find my number, I'm free?

ALEX: Here's the catch. Everyone goes free only if every single one of the hundred finds their number. If even one fails, everybody stays inside.

OLIA: Oof.

ALEX: They can agree on a plan beforehand. But once it starts, no talking. The question: if the prisoners choose the best possible plan, what's the chance that all of them go free?

OLIA: I'm scared to even do the maths.

ALEX: Hold on. Picture yourself in that line too, waiting for the box room. What are the odds? Make your call. [pause] Three… two… one.

OLIA: Zero. Well, basically zero. Each of them has a fifty-fifty shot. It's like flipping a coin a hundred times and getting heads every single time.

ALEX: If they search at random, that's exactly right. The chance is zero point, then thirty zeros, and only then a real digit.

OLIA: See? Basically never.

ALEX: But with a good plan, they win almost a third of the time.

OLIA: [pause] Alex, no. Each person has a half, whatever they do. You can't help me find my number when you can't even see which boxes I open.

ALEX: I'm not helping. Each prisoner on their own still finds their number half the time. That's not the point. Tell me, have you ever done Secret Santa?

OLIA: Sure. Every year at work.

ALEX: Everyone gives one gift to one person, and gets one gift from one person. Start with yourself and keep asking, "who do you give to?" From you to the person you give to. From them to the person they give to. And so on.

OLIA: And sooner or later I get to the person who gives to me. And from them, back to me. [pause] The circle closes.

ALEX: It always closes. Boxes work the same way. A slip is a number, and a number is the name of another box. So each box points to another box, like each person in Secret Santa points to whoever they're giving to. And all hundred boxes split up into circles like that. Loops.

OLIA: Okay, loops. What do I do with them?

ALEX: Here's the plan. You're prisoner number seven. You open box seven. Inside, say, twelve. You open box twelve. Inside, three. You open box three. Inside…

OLIA: Seven?

ALEX: Seven. You found your number.

OLIA: Wait. The next box would be seven again, where I started. So I walked my circle, and my number was in the last box before I'd get back.

ALEX: Always. Your number is waiting for you at the end of your loop. The only question is whether fifty tries is enough.

OLIA: So I find my number if my loop is fifty boxes or shorter.

ALEX: Yes.

OLIA: [pause] Oh. Hang on. Anyone else whose box is on my loop walks the exact same circle. If the loop is short, we all win. If it's long, we all lose. Together.

ALEX: [excited] There it is!

OLIA: And two long loops, each over fifty, just don't fit into a hundred boxes. So either there's one long loop, and everyone on it loses, or there's no long loop at all, and everybody walks out. [laughs] Okay, I believe in loops now.

ALEX: Welcome to the club. And the chance there's no long loop is thirty-one percent. Almost a third.

OLIA: And my own chance?

ALEX: Still a half. The plan doesn't raise anyone's own chance. It piles the failures together. Search at random, and on average fifty people fail, and almost never zero. With loops, the prisoners lose as a crowd: when they lose, about seventy-three fail on average. But almost a third of the time, nobody fails at all.

OLIA: What if we just agree on something simpler? Everyone opens boxes one to fifty.

ALEX: Then exactly fifty people fail every single time: the ones whose numbers are in the other half. Guaranteed.

OLIA: [laughs] The most reliable plan for everybody staying put.

ALEX: Very reliable. The loop does the opposite.

OLIA: So instead of spreading the failures thinly over everyone, we stack them into one pile.

ALEX: Exactly. And here's the strangest part. There could be a thousand prisoners, or a million. If each one opens half the boxes, the chance still stays at almost a third.

OLIA: Okay. So that's it, maths guarantees us thirty-one percent.

ALEX: Guaranteed. However the warden arranges the numbers, thirty-one percent is ours.

OLIA: However he arranges them? Bold.

ALEX: What?

OLIA: What if the warden knows our plan? He's not stupid. He arranges the numbers so all hundred boxes make one giant loop.

ALEX: [pause] Hmm… Then everyone opens fifty boxes of their loop and never reaches their number. A certain loss.

OLIA: So our rescuer just locked the door himself.

ALEX: [laughs] And handed the warden the key. I forgot the condition: the numbers are random, and the warden doesn't know the plan. But there is a defence. Before they start, the prisoners secretly agree on a new numbering of the boxes. Say, their "box one" is really box thirty-seven.

OLIA: And the warden doesn't have that table.

ALEX: He doesn't. So to the prisoners, the arrangement is random again, and the chance goes back to thirty-one percent.

OLIA: Where does this puzzle even come from? It sounds like something made up for job interviews.

ALEX: Close. In two thousand three, two computer scientists, Anna Gál and Peter Bro Miltersen, described it in a paper about data structures. And they didn't have prisoners. They had coloured strips of paper.

OLIA: Did they come up with the loops themselves?

ALEX: No, a colleague at Aarhus University, Sven Skyum, pointed them to it.

OLIA: So the big idea came from a colleague. As usual.

ALEX: [laughs] It happens. And in two thousand six, Eugene Curtin and Max Warshauer proved that no better plan exists. None at all.

OLIA: And how many arrangements are there to go through?

ALEX: A hundred numbers can go into a hundred boxes in so many ways that the number has a hundred and fifty-eight digits.

OLIA: [sighs] And in about a third of them, we're free.

ALEX: That's it. Now your exit exam: four points and you walk free.

OLIA: One: each prisoner has a fifty-fifty chance, whatever they do.

ALEX: Correct.

OLIA: Two: you can only multiply chances when they're independent. At random, it's basically zero.

ALEX: Next.

OLIA: Three: the loop plan. Open your own box, follow the slips, and everyone on the same loop wins or loses together. There's no long loop almost a third of the time, with a hundred prisoners or a million.

ALEX: Lovely.

OLIA: And four: if the warden knows the plan, secretly renumber the boxes.

ALEX: And that point you squeezed out of me yourself. Exam passed. On the site, be a prisoner yourself in a smaller prison with twenty boxes, and run thousands of arrangements. You can even check it at home with an ordinary deck of cards: ten cards become ten boxes. Just not while driving. The link is in the description.

OLIA: You know, that YouTube channel was right. I know the answer now, and it still feels impossible.

ALEX: [laughs] Then our work here is done.
