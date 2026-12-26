/**
 * Sample speaking answers for every built-in test, at bands 6, 7 and 8.
 * One entry per test, with the examiner text and one candidate answer per band.
 * This file is generated from the test list and the answer files.
 */

/** Candidate answers for one question at bands 6, 7 and 8. */
export interface TestSampleAnswers {
  6: string;
  7: string;
  8: string;
}

/** One question of a test with its three sample answers. */
export interface TestSampleQuestion {
  id: string;
  part: 1 | 2 | 3;
  examiner: string;
  answers: TestSampleAnswers;
}

/** All sample questions of one built-in test. */
export interface TestSampleEntry {
  title: string;
  questions: TestSampleQuestion[];
}

export const TEST_SAMPLES: Record<string, TestSampleEntry> = {
  "default": {
    title: "Everyday life, skills and learning",
    questions: [
      {
        id: "p1-home",
        part: 1,
        examiner: "Do you live in a house or an apartment?",
        answers: { 6: "I live in an apartment. It is on the third floor of a small building. It is not very big, but it is clean and close to my work.", 7: "I live in a two-bedroom apartment just outside the city centre. It's not particularly spacious, but it's bright and well located, so it suits my lifestyle quite well. I also like that the bus stop is only a few minutes away.", 8: "I'm currently in a compact flat about a ten-minute walk from the centre. It's nothing fancy, and the kitchen is tiny, but it has everything I need and the location is hard to beat. Honestly, I'd rather have a small place in a lively area than a big house in the middle of nowhere." },
      },
      {
        id: "p1-neighbourhood",
        part: 1,
        examiner: "What do you like most about your neighbourhood?",
        answers: { 6: "I like my neighbourhood because it is quiet and clean. There is a small park near my home. I can walk to the shops in five minutes.", 7: "What I like most is how convenient it is. There's a small park around the corner and a few shops within walking distance, so I can get almost everything I need without taking the bus. It's also a very safe area at night.", 8: "Honestly, it's the atmosphere that makes it. There's a lovely little park round the corner, a decent bakery on the next street, and neighbours who actually stop for a chat. Everything I need is within walking distance, which is a real luxury these days, and I never feel the need to move anywhere else." },
      },
      {
        id: "p1-relax",
        part: 1,
        examiner: "What do you usually do to relax at the weekend?",
        answers: { 6: "At the weekend, I usually stay at home and watch films. Sometimes I go to a cafe with my friends. I also sleep a lot because I am tired after work.", 7: "It depends on the week, really. On Saturday mornings I tend to catch up on sleep, and then I usually meet a friend for coffee. If the weather is nice, I like going for a walk in the park.", 8: "I tend to keep my weekends pretty low-key. Saturday mornings are for a slow breakfast and a long walk, and then I'll usually meet up with friends for coffee or cook something nice at home. Come Sunday evening, I like to switch off completely before the week starts." },
      },
      {
        id: "p2-skill",
        part: 2,
        examiner: "Describe a skill you learned that you found difficult at first. You should say: what the skill was; why you decided to learn it; how you learned it; and explain how you felt when you finally improved.",
        answers: { 6: "I want to talk about riding a bike. When I was a child, I could not ride a bike, and I felt sad because my friends could ride. So I decided to learn it. My father helped me. We went to a big park near my house on Sundays. He held the bike and I tried to ride. I fell many times and my legs were hurt. But I did not stop. After two weeks, I could ride alone. I felt very happy and proud. Now I ride my bike to school or to the park. I think this skill is very useful for me. It is also good for my health. My friends and I often ride together at the weekend.", 7: "I'd like to talk about swimming, which I learned when I was around twelve years old. My parents thought it was an important safety skill, and I also wanted to join my friends at the pool in summer, so I signed up for lessons at the local pool. The teacher started with breathing and floating, and to be honest, that part was quite frustrating because I kept getting water up my nose. It was difficult at first because I was afraid of deep water. My teacher was very patient with me. She told me to relax and to move my legs slowly. I practised twice a week for a few months, and gradually everything became more natural. I remember the day I swam a full length on my own. I felt really pleased with myself, and I could not stop smiling. These days I still swim at weekends, and it's become one of my favourite ways to relax after a busy week.", 8: "I'd like to talk about playing the guitar, which I picked up in my early twenties. I'd always envied people who could just grab a guitar at a party and play, so I decided to teach myself. I started with free video lessons online, and I made a point of practising for about twenty minutes every evening. The first few weeks were honestly quite painful. My fingertips were sore and my chords sounded terrible, and I came close to giving up more than once. What kept me going was picking one simple song and playing it badly until it started to sound like music. I remember the first time I sang along without losing the rhythm. I was absolutely thrilled, because it proved that the hours of practice had actually paid off. It has also taught me that patience really does matter when you learn something new. These days I play almost every weekend, and it's still one of the most rewarding things I've ever learned." },
      },
      {
        id: "p3-giveup",
        part: 3,
        examiner: "Why do you think some people give up when a new skill feels difficult at first?",
        answers: { 6: "I think some people give up because they cannot see fast results. They try a new thing for a few days, and it is still hard, so they feel sad. Also, some people are very busy, and they do not have time to practise. Then they stop. But I think it is normal to be slow at the start. It takes time to become good at something.", 7: "There are several reasons, I suppose. A lot of people expect to improve quickly, and when they do not see progress after a week or two, they get discouraged and stop. Others simply do not have enough time to practise regularly, especially if they have a full-time job. Also, some people do not have anyone to encourage them. I think support from friends or a teacher can really make a difference.", 8: "I think it usually comes down to expectations. People often imagine they'll pick something up in a couple of weeks, and when reality kicks in, they feel discouraged and quietly walk away. On top of that, life gets in the way. If someone is juggling a demanding job and a family, finding the energy to practise regularly is a real challenge. And some people just don't have anyone cheering them on, which matters more than we'd like to admit. Having a teacher or a friend who notices your progress can keep you going through the frustrating stage." },
      },
      {
        id: "p3-internet",
        part: 3,
        examiner: "How has the internet changed the way people learn practical skills?",
        answers: { 6: "The internet is very helpful for learning. Before, people needed a teacher or a book. Now they can watch videos online and learn by themselves. They can find lessons about cooking, drawing or fixing things. Also, they can learn at home and at any time. So it is easier than before.", 7: "The internet has made a huge difference. In the past, if you wanted to learn something practical, you often had to find a class or a teacher. Now you can watch tutorials at any time and pause or repeat them as often as you like. I think this makes learning more flexible and much cheaper for many people. Of course, there is a lot of poor advice online, so you have to choose well.", 8: "It's revolutionised it, really. A couple of decades ago, learning a practical skill usually meant paying for a course or finding someone who was willing to teach you. Now anyone with a phone can watch step-by-step tutorials, pause them, rewind them and try again in their own kitchen or garage. That said, the downside is the sheer amount of questionable advice out there, so you need to be careful which sources you trust. Still, on balance, it's made practical learning far more accessible and affordable. And for many people it has replaced paid classes altogether." },
      },
      {
        id: "p3-school",
        part: 3,
        examiner: "Do you think schools should teach more practical skills instead of academic subjects?",
        answers: { 6: "Yes, I think so. Academic subjects are important, but practical skills are also useful in life. For example, students need to learn how to cook, how to manage money or how to fix simple things. These lessons help them when they finish school. So I think schools should teach more practical skills.", 7: "I think schools need a balance of both. Academic subjects are important for developing thinking skills, but practical subjects are just as useful in daily life. Many students leave school without knowing how to cook a proper meal or manage a budget, which I think is a real gap. So yes, schools should give practical skills more time, but I wouldn't want to see academic subjects pushed out. A mix of both seems the sensible answer.", 8: "To some extent, yes, though I wouldn't want to see academic subjects pushed out entirely. There's no denying that things like cooking, budgeting and basic DIY are skills everyone needs, and many young people finish school without them. On the other hand, academic subjects teach you how to think critically and to argue a point, which is valuable in its own right. So ideally schools would strike a better balance, giving practical skills a more prominent place alongside the traditional ones. It's about preparing students for real life, not just exams." },
      },
    ],
  },
  "travel-food-celebrations": {
    title: "Travel, food and celebrations",
    questions: [
      {
        id: "p1-meal",
        part: 1,
        examiner: "What is a meal you often cook or eat at home?",
        answers: { 6: "I often eat rice with chicken and vegetables. My mother cooks it at home. It is easy to make and it is also cheap. I eat it almost every day for lunch or dinner.", 7: "A meal I have very often is a simple fried rice with eggs and vegetables. It's quick to make after work, and it's also quite cheap. I usually add some soy sauce and spring onions, which makes it taste really good.", 8: "Probably a stir-fry with noodles and whatever vegetables are left in the fridge. I make it at least twice a week because it takes barely fifteen minutes and it's pretty healthy. I chuck in some garlic, soy sauce and a bit of chilli, and it honestly tastes better than a takeaway. It's my go-to meal when I'm tired and cannot be bothered to cook properly." },
      },
      {
        id: "p1-travel",
        part: 1,
        examiner: "How do you usually travel to work or school?",
        answers: { 6: "I usually go to work by motorbike. It takes about twenty minutes. Sometimes the traffic is bad, but I like riding because it is fast. When it rains, I take the bus.", 7: "I normally take the bus because I don't own a car. It takes about half an hour, which isn't too bad, and I can read or listen to a podcast on the way. The only downside is that the buses aren't very frequent in the evening.", 8: "I cycle most days, unless the weather is really awful. It's only about fifteen minutes each way, and it wakes me up far better than a coffee would. Plus it saves me a small fortune on bus fares, so I can't complain. When it pours, I'll grab the tram instead, but that's pretty rare." },
      },
      {
        id: "p1-festival",
        part: 1,
        examiner: "What is a festival or holiday you enjoy in your country?",
        answers: { 6: "I like Tet, the New Year festival in my country. It is in January or February. My family cleans the house and cooks special food. We also visit our grandparents and give lucky money to children. I feel happy at this time.", 7: "The one I enjoy most is Tet, the Vietnamese New Year. It usually falls in late January or February. Families get together, clean the house and cook traditional dishes like rice cakes. I love the atmosphere because the whole city slows down and everyone seems happier.", 8: "I'd have to say Tet, our New Year festival. It's always around late January or February, and the run-up to it is almost more fun than the holiday itself. Everyone tidies their home, cooks traditional dishes and visits relatives. What I love most is how the whole country seems to pause for a few days." },
      },
      {
        id: "p2-trip",
        part: 2,
        examiner: "Describe a short trip you took to a place near your home. You should say: where you went; who you went with; what you did there; and explain why you remember this trip.",
        answers: { 6: "I want to talk about a short trip to a lake near my town. I went there last summer with my two best friends. We went by motorbike in the morning. The lake is about thirty minutes from my house. We rented a small boat and we went around the lake. After that, we ate some food and took many photos. The weather was very nice and sunny. I remember this trip because it was our first trip together without our parents. We laughed a lot and we felt very free. It was a simple day, but it made me very happy. I hope we can go there again next year.", 7: "I'd like to talk about a day trip I took to a small hill near my hometown. I went there with my cousin about two years ago. It's only about an hour from my house, so we decided to leave early in the morning and go by motorbike. When we arrived, we walked up to the top, took photos and had a picnic on the grass. The view was lovely, and the weather was perfect, so we stayed until the late afternoon. We also stopped at a small cafe on the way back and tried the local tea, which was delicious. I remember this trip because it was my first time going up that hill, even though it had been close to home all my life. It also reminded me that you don't need to travel far to have a great day out. We still laugh about getting lost on the way home.", 8: "I'd like to talk about a short trip I took to a coastal village about an hour from where I live. I went there with two close friends on a whim, because we all needed a break from work. We drove down early on a Saturday morning and spent the day wandering along the beach and around the little fishing harbour. In the afternoon we hired bikes and followed a path that runs along the cliff, which offered stunning views of the sea. We took dozens of photos, mostly silly ones. I remember this trip because it was completely unplanned, and somehow that made it more fun. We ended up eating grilled fish at a tiny family-run restaurant, and the owner was so welcoming that we stayed chatting for ages. By the time we got home we were exhausted but really happy. It reminded me that the best memories often come from simple, spontaneous days out. I still have one of those photos on my desk, and it always makes me smile." },
      },
      {
        id: "p3-foreign-food",
        part: 3,
        examiner: "Why do you think people enjoy trying food from other countries?",
        answers: { 6: "I think people like foreign food because it is new and interesting. They can taste new flavours and spices. Also, it is a good way to learn about another culture. In my city, there are many restaurants from other countries, so people can try them easily. It is fun and exciting.", 7: "I think it's partly curiosity and partly because food is such a big part of culture. Trying a new dish is a safe and enjoyable way to experience another country without travelling there. These days, with so many international restaurants and cooking shows, it's also much easier to discover new flavours than it used to be. For many people, it's also a way to feel connected to friends or partners from other backgrounds.", 8: "I think it's a mix of curiosity and connection, really. Food is one of the most accessible ways to experience another culture, and unlike learning a language or visiting a country, you can do it over a single meal. It helps that global cuisines are so widely available now, whether that's through restaurants, online recipes or friends cooking for each other. On top of that, sharing food is inherently social, so trying something foreign is often tied to happy memories with people we care about. So it's equal parts adventure and familiarity, in a way." },
      },
      {
        id: "p3-booking",
        part: 3,
        examiner: "How has the internet changed the way people plan their holidays?",
        answers: { 6: "The internet is very useful for planning holidays. Before, people went to travel offices to buy tickets. Now they can book tickets and hotels online from home. They can also read reviews from other people and find cheap prices. So it is faster and easier than before. But sometimes they spend too much time looking at many websites.", 7: "The internet has changed planning a lot. In the past, people relied on travel agents, but now most of us can compare prices, book flights and hotels, and read reviews in a few minutes. It also makes it easy to find local tips and hidden places. The downside is that you can spend hours scrolling through options and still not be sure. Overall, I think it has made planning much more flexible.", 8: "It's changed it beyond recognition, really. A generation ago, most people would walk into a travel agent and let them handle everything. Now we book flights, compare hotels and read dozens of reviews before making a decision, often in a single evening. It's empowering because you can find bargains and local gems that no agent would know about. That said, the endless choice can be overwhelming, and I've often spent more time planning a weekend away than the weekend itself. Still, I'd rather have too many options than too few, and it's definitely made travel more accessible for ordinary people." },
      },
      {
        id: "p3-festivals",
        part: 3,
        examiner: "Do festivals and public holidays help bring people together?",
        answers: { 6: "Yes, I think they do. During festivals, people go home to their families and meet their old friends. Neighbours also visit each other and share food. In my country, the streets are busy and people seem happier. So festivals help people feel closer and stronger as a community.", 7: "Yes, I think they definitely help. Public holidays give people time to go home and reconnect with family and old friends, which is hard to do during a busy work week. Festivals also bring neighbourhoods together through events and shared traditions. They give everyone a common reason to celebrate. Of course, some people use the time just to rest, and that's fine too. But on the whole, I believe they strengthen the sense of community.", 8: "I'm convinced they do, yes. A public holiday is one of the few times when almost everyone slows down at the same moment, and that gives families and old friends a natural excuse to reconnect. Festivals go a step further because they involve shared rituals and local events, which makes people feel part of something bigger than themselves. Having said that, I don't think it's automatic. If a holiday becomes purely commercial, it can feel hollow. But when it's rooted in real traditions, it brings people together in a way very few other things can." },
      },
    ],
  },
  "work-technology-habits": {
    title: "Work, technology and daily habits",
    questions: [
      {
        id: "p1-morning",
        part: 1,
        examiner: "What is the first thing you usually do after you wake up?",
        answers: { 6: "The first thing I do is check my phone. I look at messages and the news. Then I get up and drink a glass of water. After that, I make breakfast and go to work.", 7: "The first thing I do is check my phone for messages and the news. Then I get up, drink a glass of water and make a quick breakfast. I usually need about twenty minutes and a cup of coffee before I feel properly awake.", 8: "Honestly, the first thing I do is check my phone, which I know isn't the healthiest habit. I scan my messages, then get up, drink a big glass of water and make a proper coffee. I need a quiet half hour before I'm ready to deal with anyone. On workdays I also stretch for five minutes, which helps me start the day in the right frame of mind." },
      },
      {
        id: "p1-messages",
        part: 1,
        examiner: "Do you prefer to send a message or make a phone call? Why?",
        answers: { 6: "I prefer to send a message. It is easy and I can write when I have time. I also feel shy on the phone. But if the thing is very important, I call. So I usually send messages to my friends.", 7: "I definitely prefer sending a message. It's convenient because the other person can reply whenever they have time, and I can think about what I want to say. I only make a call when the matter is urgent or too complicated to type.", 8: "On balance, I'd much rather send a message. It gives me time to think and means I'm not interrupting whatever the other person is doing. Phone calls still have their place, though, especially for anything sensitive or urgent, because tone gets lost in text. So it depends on the situation, but nine times out of ten I'll text first." },
      },
      {
        id: "p1-worktool",
        part: 1,
        examiner: "What is one tool or app you use often at work or school?",
        answers: { 6: "I often use a calendar app on my computer. I use it to remember my meetings and my homework. It is very useful because I forget things easily. I also set alarms on my phone.", 7: "One app I use every day is a task manager called Trello. My team uses it to track what we're working on and who is responsible for each task. It's really useful because I can see everything in one place and I never forget a deadline.", 8: "Probably a shared notes app that keeps my whole team in sync. We use it for meeting notes, to-do lists and half-finished ideas, so nothing gets lost in email. It's become my second brain, honestly. I'd be lost without it. It's also great because I can pull it up on my phone and add something the moment it pops into my head." },
      },
      {
        id: "p2-helped",
        part: 2,
        examiner: "Describe a time you helped someone learn something new. You should say: what they wanted to learn; how you helped them; what was difficult about it; and explain how you felt when they learned it.",
        answers: { 6: "I want to talk about a time I helped my younger sister learn maths. She was in grade six, and she had a big test at school. She did not understand fractions, so she asked me for help. I explained the lesson again and again. I drew some pictures to make it easier. I also gave her some easy exercises and we did them together. It was difficult because she was worried and she cried sometimes. But I told her to be patient. After one week, she could do the exercises alone. When she got a good score, I felt very happy. I was proud of her, and I felt useful.", 7: "I'd like to talk about a time I helped a colleague learn to use a new design program. She had just joined the team, and she needed to create some simple graphics for a project. I sat with her for an hour each day for about a week and showed her the basics step by step. The difficult part was that she had never used any similar software, so even small things like layers and shortcuts felt confusing to her. I tried to explain them with examples from her own work. Another thing that helped was giving her a small practice task every day, so she could see her own progress. When she finally made a poster on her own, she was so pleased. I felt genuinely proud of her, and it was nice to know I had saved her hours of frustration. It also made me realise how much I had learned myself without noticing.", 8: "I'd like to talk about helping a friend learn to drive. She had failed her test once and was really nervous about getting back behind the wheel, so I offered to take her out on quiet roads at weekends. What she wanted to learn was mainly parking and pulling out at junctions, so we spent several sessions just focusing on those. The tricky part was her confidence rather than her technique. Every time she made a small mistake, she would panic, so I had to stay calm and break each step down into little pieces. Gradually she got smoother and I could see she was starting to trust herself. When she passed her test a few weeks later, she rang me straight away. I felt genuinely proud of her, and it was wonderful to see how much difference a bit of patience had made. It also taught me that when someone is learning, confidence matters just as much as guidance. Helping her was honestly as rewarding as passing my own test. These days she teases me that she drives more confidently than I do." },
      },
      {
        id: "p3-remote",
        part: 3,
        examiner: "Is it better for people to work from home or in an office?",
        answers: { 6: "I think it depends on the job. Working from home is good because people do not spend time travelling to work. They can also work in a quiet place and save money. But in an office, people can talk to their team easily. I think many people like working from home more, but sometimes they feel lonely.", 7: "I think it depends on the type of work and the person. Working from home is great because you save time and money on commuting, and many people focus better in their own space. However, in an office you can share ideas face to face and learn from colleagues more easily. Also, new employees really benefit from being around more experienced staff. I think a hybrid approach is probably the best solution for most people.", 8: "I think it very much depends on the role and the individual. For focused tasks, working from home can be far more productive, since there are fewer interruptions and no commute. But offices still have a real advantage for collaboration and mentoring, especially for younger staff who learn just by being around experienced people. A rigid full-time return to the office can feel pointless, while full remote work can be isolating. Personally, I'd argue a hybrid model, where people come in a couple of days a week, gets the best of both worlds." },
      },
      {
        id: "p3-teamwork",
        part: 3,
        examiner: "How has technology changed the way people work in teams?",
        answers: { 6: "Technology has changed teamwork in many ways. Before, people needed to work in the same room. Now they can work together from different places. They use emails, video calls and shared documents. This is fast and convenient. But sometimes it is harder to talk about problems when people are far away.", 7: "Technology has made teamwork much more flexible. Teams can now work together from different cities or even countries, and tools like shared documents and group chats mean everyone can see updates instantly. It saves a lot of time compared with sending emails back and forth. On the other hand, I think it can be harder to build real trust when people rarely meet in person. So I think the key is to use the tools well and still meet face to face sometimes.", 8: "It's transformed it completely. Teams can now collaborate across time zones, share documents in real time and jump on a video call at a moment's notice, which would have been unthinkable twenty years ago. That flexibility saves a huge amount of time and lets companies recruit talent from anywhere. The downside, though, is that communication can become quite transactional, and it's easy for quieter team members to be overlooked. In my experience, a bit of face-to-face contact still goes a long way, so the best teams blend the digital tools with occasional in-person meetings." },
      },
      {
        id: "p3-newtools",
        part: 3,
        examiner: "Should people learn to use new technology as soon as it appears?",
        answers: { 6: "I do not think so. Some new technology is not very good at the start. It can have many problems, and people waste time learning it. It is better to wait a little and see if it is really useful. Then they can learn it later. But for some things, like a new phone app, it is fine to try it quickly.", 7: "Not always, I think. It can be exciting to try new things early, and sometimes people get an advantage from learning them first, especially at work. However, many new tools disappear within a year or two, so spending hours learning them can be a waste of time. I think it's sensible to wait a little and see which tools people actually find useful before investing effort. That said, for things related to your job, keeping up is often necessary.", 8: "Not necessarily, no. It's tempting to jump on every new gadget that appears, but a lot of them vanish within a year or two, and the time you invest in learning them never pays off. That said, in some fields staying up to date is almost expected, especially in technology, where early familiarity can give you an edge. I think the sensible approach is to wait until a tool proves it's genuinely useful to your work or daily life, and then learn it properly rather than half-heartedly. So I'd say be curious, but be selective." },
      },
    ],
  },
  "cities-nature-environment": {
    title: "Cities, nature and the environment",
    questions: [
      {
        id: "p1-city",
        part: 1,
        examiner: "Is your city or town a good place for young people to live?",
        answers: { 6: "Yes, I think my city is a good place for young people. There are many universities and jobs here. Young people can also find cafes, cinemas and sports centres. But the traffic is a problem, and the rent is quite expensive for young people.", 7: "Overall, yes. There are plenty of jobs, universities and things to do in the evening, so young people never get bored. The main drawback is the cost of housing, because rents in the centre have gone up a lot. Still, I think the opportunities make it worth staying.", 8: "On the whole, yes, though it has its downsides. There's a real buzz about the place, with plenty of jobs, nightlife and chances to meet people from all over. The catch is that rents have shot up, so many young people end up living further out or sharing with several housemates. If the city could sort out housing and public transport, it would be a fantastic place to start out." },
      },
      {
        id: "p1-nature",
        part: 1,
        examiner: "How often do you spend time in a park or in nature?",
        answers: { 6: "I go to a park about once a week. Usually I go on Sunday morning with my family. We walk around the lake and sit on the grass. Sometimes I go alone to read a book. I feel relaxed there.", 7: "I try to spend time outdoors a few times a week. There's a decent park near my flat, so I often go for a short walk after work, and at weekends I like to go a bit further, maybe to the hills outside the city. It really helps me clear my head.", 8: "As often as I can, ideally a few times a week. I'm lucky enough to live near a park, so I usually go for a walk after work, and at weekends I'll head further out into the countryside if the weather allows. Being surrounded by trees does wonders for my mood, so I treat it as part of my routine rather than a treat." },
      },
      {
        id: "p1-walking",
        part: 1,
        examiner: "Do you often walk or cycle in your area?",
        answers: { 6: "Yes, I walk a lot in my area. I usually walk to the market and to my friends' houses. Sometimes I cycle to the park on Sundays. The streets are not very good for bikes, but walking is easy and healthy.", 7: "Yes, I do quite a lot of walking. Most places I need are within walking distance, so I rarely take the bus for short trips. I cycle occasionally at weekends, but I wouldn't cycle to work because the roads are quite busy.", 8: "I walk almost everywhere, to be honest. There's a good pavement network near me and shops, cafes and a park are all within fifteen minutes on foot. I do cycle a bit at weekends, though the roads aren't especially bike-friendly. Still, I'd much rather walk than sit in traffic." },
      },
      {
        id: "p2-greenplace",
        part: 2,
        examiner: "Describe a park or green place you visited and enjoyed. You should say: where it is; when you went there; what you saw or did; and explain why you liked it.",
        answers: { 6: "I want to talk about a big park in my city. It is in the centre, near the river. I went there last spring with my friends. We went on a Saturday morning. We walked around the river and took many photos. The park has many flowers and tall trees. We saw some birds and a small lake. We sat on the grass and ate sandwiches. I liked this park because it was quiet and beautiful. The air was fresh and clean. It was very different from my busy street. I felt calm and happy there. I want to visit it again with my family.", 7: "I'd like to talk about a park called Sunset Park, which is about twenty minutes from my home by bus. I went there last autumn with a few friends from university. We arrived around midday and spent the whole afternoon there. We walked along the lake, took plenty of photos and even rented a small boat for half an hour. There were lots of trees with yellow and red leaves, and the atmosphere was really peaceful. We also found a small cafe near the entrance and had some hot tea before going home. I liked it because it felt far away from the busy city, even though it was quite close. It was also free, which is a big plus for students. We stayed until the sun went down, and the view over the water was stunning. It was one of the most relaxing days I've had this year. I'd definitely go back in spring.", 8: "I'd like to talk about a botanical garden on the edge of my city, which has become one of my favourite places to unwind. I went there for the first time last spring with two friends, on a crisp Sunday morning. We spent hours wandering along the winding paths, which are lined with flowers and enormous old trees. We saw a huge glasshouse full of tropical plants and even watched a heron fishing in one of the ponds. We also grabbed coffee from a little kiosk and sat on a bench watching the world go by. What I loved most was how peaceful it felt. You could barely hear the traffic, and the whole place smelled of blossoms. It cost almost nothing, and I came away feeling completely refreshed. I've been back twice since, and it never disappoints. It's the kind of place that makes you forget you're in a busy city at all. I'd recommend it to anyone who needs a break from screens and noise. Next time I want to take my parents, because I think they would enjoy it just as much." },
      },
      {
        id: "p3-bigcities",
        part: 3,
        examiner: "Why do many people move from the countryside to big cities?",
        answers: { 6: "Many people move to big cities because there are more jobs. It is easier to find work and to earn more money. Cities also have better schools and hospitals. Young people want to study or to meet more people. But life in the city is sometimes noisy and expensive.", 7: "There are several reasons. The biggest one is probably work, because most companies and opportunities are in cities. Young people also move for university, and I think the idea of a more exciting lifestyle attracts a lot of them. Cities also offer better hospitals and public transport. Of course, this puts pressure on housing and services, but for many people the benefits are worth it. So it's not surprising that cities keep growing.", 8: "It's mainly about opportunity, I think. Cities concentrate jobs, universities and specialist services in one place, so anyone ambitious or looking for a particular career often has little choice but to move. There's also the social side: cities are where you meet people with similar interests, and that matters a great deal when you're young. On top of that, amenities like good hospitals and public transport are often far better than in rural areas. Of course, this creates pressure on housing and infrastructure, but as long as the gap in opportunity remains, people will keep moving in." },
      },
      {
        id: "p3-traffic",
        part: 3,
        examiner: "What can cities do to reduce traffic in busy areas?",
        answers: { 6: "I think cities can do some things to reduce traffic. First, they can make buses and trains better and cheaper, so people do not use cars. Second, they can build more bike roads. Third, they can make people pay to drive in the city centre. I think these ideas can help a lot, but they take time.", 7: "There are a few measures that could help. Cities should invest in good public transport, because many people only use cars because the buses are unreliable. Building safe cycle lanes would also encourage more people to leave the car at home. Some cities charge drivers to enter the centre, which seems to work well. It's important to give people good alternatives before making driving harder.", 8: "I think the most effective approach is to make the alternatives so good that driving becomes the less attractive option. That means frequent, affordable public transport, safe cycle lanes and walkable neighbourhoods. Congestion charges, like the one in London, can also work, but only if people have a realistic way to leave the car behind, otherwise it just punishes poorer drivers. Companies can help too, by allowing remote work a couple of days a week. None of this is easy, but the cities that have been boldest seem to be seeing real results." },
      },
      {
        id: "p3-env-schools",
        part: 3,
        examiner: "Should schools teach children more about protecting the environment?",
        answers: { 6: "Yes, I think schools should teach children about the environment. Children are the future, so they need to know how to protect it. They can learn about recycling, saving water and planting trees. These are simple things, but they are important. Also, children can teach their parents about these ideas at home.", 7: "Yes, definitely. Children pick up habits when they are young, so teaching them about recycling, saving energy and protecting nature can last a lifetime. It also helps if the lessons are practical, for example a recycling project or a school garden, rather than just theory. That way, students see that their actions actually make a difference. I think it should cover everyday choices like using less plastic and saving water, not only big global problems.", 8: "I think they should, yes. Environmental issues are going to affect today's children far more than previous generations, so it makes sense for school to prepare them. What matters is how it's taught. If it's just a lecture about melting ice caps, it can feel remote and even scare children. But if it's practical, like running a school garden, cutting waste in the canteen or learning about local wildlife, it sticks. It also helps parents get involved through their children. So I'd say it should be woven into everyday subjects rather than treated as an optional extra." },
      },
    ],
  },
  "photos-reading-memories": {
    title: "Photos, reading and memories",
    questions: [
      {
        id: "p1-photos",
        part: 1,
        examiner: "Do you take many photos with your phone?",
        answers: { 6: "Yes, I take many photos with my phone. I take photos of my friends, my food and beautiful places. I usually take photos when I go out with my family. Then I put them on social media.", 7: "Yes, quite a lot, probably more than I should. I mostly take photos of my friends, interesting places and food when I go out. I like looking back at them at the end of the year to remember what I did. I also like sharing the good ones with my family.", 8: "Yes, probably more than I need to, to be honest. My camera roll is full of shots of my friends, my morning coffee and sunsets I couldn't resist. I rarely look at them afterwards though, which makes me wonder why I take so many. Still, I like having them there as a kind of diary." },
      },
      {
        id: "p1-reading",
        part: 1,
        examiner: "What kind of books or articles do you like to read?",
        answers: { 6: "I like to read short stories and news articles on my phone. I also like books about history. I read before I go to bed, because it helps me sleep. I do not read very long books because I am busy.", 7: "I mostly read non-fiction, especially books about psychology and business. I also follow a few news sites and read longer articles on my commute. I prefer real stories and practical ideas to novels, though I do enjoy a good thriller now and then. Reading at night is how I switch off from my screen-heavy day.", 8: "I'm a bit of a non-fiction junkie, to be honest. I love popular science and history books, the kind that explain how the world works. I also read long articles on current affairs, usually on the train. I do try to read a novel every now and then, but I always end up drifting back to factual stuff. Reading before bed is probably the only screen-free half hour I get." },
      },
      {
        id: "p1-rainy",
        part: 1,
        examiner: "What do you usually do on a rainy day?",
        answers: { 6: "On a rainy day, I usually stay at home. I watch films or listen to music. Sometimes I cook something warm, like soup or noodles. If I have homework, I do it in the afternoon. I like rainy days because I can rest.", 7: "On a rainy day I tend to stay in and make the most of it. I'll put on a film or a podcast, make a cup of tea and maybe bake something if I'm feeling energetic. If I really have to go out, I'll take a bus rather than walk, but otherwise I quite enjoy the excuse to slow down.", 8: "I actually love a rainy day, as long as I don't have to go anywhere. I'll curl up with a film or a good book, make something warm like soup and just enjoy the sound against the window. If I'm feeling productive I might sort out my flat, though usually the afternoon drifts by pleasantly. It's the perfect excuse to switch off." },
      },
      {
        id: "p2-photo",
        part: 2,
        examiner: "Describe a photo or picture that you like a lot. You should say: what it shows; where you took it or where you saw it; when you took or saw it; and explain why you like it.",
        answers: { 6: "I want to talk about a photo I like very much. It is a photo of my family at the beach. I took it three years ago, when we went to the sea for a holiday. In the photo, my parents and my brother are standing near the water, and everyone is smiling. The sun is going down, so the sky is orange and pink. I took the photo with my old phone. I like this photo because it was a very happy day for us. We rarely go on holiday together now, so it is a special memory. I often look at it when I feel sad, and it makes me smile again.", 7: "I'd like to talk about a photo that I really love, which is a picture of my grandparents on their wedding anniversary. I took it about four years ago at a small family dinner in my hometown. In the photo, my grandmother is laughing and my grandfather is looking at her with a big smile, and the table behind them is covered with flowers and food. It's not a professional photo at all, and the lighting is a bit poor, but I think that makes it feel more real. We had it printed and gave it to them in a frame. My grandmother now keeps it on the shelf in the living room. I like it because it captures them completely naturally, without anyone posing. It reminds me of a really warm evening with the whole family, and I know I'll treasure it even more in the future. Every time I visit, I see it and remember that night.", 8: "The photo that springs to mind is a black-and-white shot of my grandfather with my little cousin on his shoulders. I took it about three years ago at a family gathering in my hometown, in the garden of my aunt's house. In the frame, my cousin is laughing her head off and my grandfather is grinning up at her, with the old mango tree in the background. I nearly missed it because I was just fiddling with my camera, and I clicked almost without thinking. It turned out to be one of the best photos I've ever taken. I love it because it looks completely unposed; nobody is putting on a face for the camera. There's something timeless about it, almost like it could have been taken decades ago. I had it printed and gave it to my aunt, and she burst into tears. It reminds me that the most precious pictures are often the ones you didn't plan at all. These days it sits on my desk, and it still makes me smile whenever I glance at it." },
      },
      {
        id: "p3-manyphotos",
        part: 3,
        examiner: "Why do people take so many photos today?",
        answers: { 6: "I think people take many photos today because phones are very easy to use. Everyone has a camera in their pocket. Also, people want to show their life on social media. They take photos of their food, their friends and their trips. It is fast and cheap, so they take hundreds of pictures.", 7: "There are a few reasons, I think. First, phones make it incredibly easy because the camera is always in your pocket. Second, social media encourages people to share their experiences, so there's a bit of pressure to document everything. Also, we don't pay for film anymore, so it costs nothing to take a hundred shots and choose the best one. I think it's also about wanting to hold on to memories before they fade.", 8: "It's mostly down to convenience and social pressure, I'd say. Since phones are always in our pockets, taking a photo costs virtually nothing, and we no longer have to worry about wasting film. On top of that, social media rewards people for showing where they are and what they're doing, so there's a real incentive to document everything. And there's something comforting about capturing a moment before it slips away. The trouble is that we sometimes end up seeing life through a screen instead of actually living it." },
      },
      {
        id: "p3-screens",
        part: 3,
        examiner: "Is reading on a screen different from reading on paper?",
        answers: { 6: "I think reading on a screen is different from reading on paper. On a screen, it is easy to check other things, like messages, so I lose my attention. Paper is quieter and I can read for a longer time. Also, paper does not hurt my eyes as much. But screens are cheap and easy to carry.", 7: "I think there is a real difference. On a screen, it's very easy to get distracted by notifications, so I find I read more slowly and remember less. With paper, I can focus much better and I can also write notes in the margin. On the other hand, screens are lighter and cheaper, and for short articles I actually prefer them. So it depends on what I'm reading.", 8: "Yes, I think so, and not just because of the distractions. On a screen, you tend to skim, because you're used to scrolling quickly, and I often find it harder to remember what I've read. Paper feels slower and more deliberate, and I can absorb the argument much better. That said, screens win on convenience and price, so for news and short pieces I'm happy to read on my phone. For anything I really want to get to grips with, though, I'll always print it out or buy the book." },
      },
      {
        id: "p3-memories",
        part: 3,
        examiner: "Do photos help people remember the past, or do they change how we remember it?",
        answers: { 6: "I think photos help people remember the past. When I look at old photos, I remember things I forgot. For example, I can remember my birthday parties and my old friends. But sometimes photos only show the good times, not the bad times. So I think they help a little, but they are not the whole story.", 7: "I think they do both. On one hand, photos help us remember details that we would otherwise forget, and they bring back strong emotions. On the other hand, they only capture one tiny moment, usually a happy one, so over time our memory of an event can become just the photo rather than the full experience. I think that's especially true now that people curate their photos for social media. So they keep memory alive, but they can also shape it.", 8: "A bit of both, I think. Photos are brilliant at triggering memories that would otherwise be lost, and looking back at an old holiday can bring the whole experience flooding back. But there's a catch: a photo only captures one frame, usually the happiest one, so over time we can end up remembering the picture rather than what really happened. With social media, where people cherry-pick and filter everything, I think that effect is even stronger. So photos help us remember, but they also quietly rewrite the past." },
      },
    ],
  },
  "shopping-neighbours-routines": {
    title: "Shopping, neighbours and routines",
    questions: [
      {
        id: "p1-shops",
        part: 1,
        examiner: "Do you like going to shops or shopping online?",
        answers: { 6: "I like going to shops more than shopping online. I can touch the things and try them before I buy. I also like to walk around the mall with my friends. But sometimes I buy small things online because it is fast.", 7: "I prefer going to shops, especially at the weekend. I like seeing the clothes and trying things on, and if something doesn't fit I can change it straight away. I do buy small things online if it's convenient, but for anything expensive I'd rather shop in person.", 8: "On the whole I'd rather go to a physical shop. I like talking to the staff, trying things on and being able to walk out with the item straight away. Online shopping is convenient for bargains, but I've had too many disappointing deliveries. For anything I care about, I'd rather see it in person first." },
      },
      {
        id: "p1-neighbours",
        part: 1,
        examiner: "Do you know your neighbours well?",
        answers: { 6: "Yes, I know my neighbours a little. I know the family next door, and we say hello every morning. Sometimes they give us vegetables from their garden. I do not know all the people on my street, but I think they are friendly.", 7: "I know the ones next door fairly well. We chat when we see each other and we keep an eye on each other's flats when someone is away. Beyond that, I don't really know many people on the street, which is a bit of a shame, but people are generally friendly.", 8: "The people right next door, yes, pretty well. We sometimes have dinner together and we take in each other's parcels. Beyond that, I'd say I know the faces more than the names. It's a friendly street, but like most city places, everyone's busy, so that easy closeness you get in a village is harder to come by." },
      },
      {
        id: "p1-mornings",
        part: 1,
        examiner: "What is one thing you do every morning?",
        answers: { 6: "One thing I do every morning is make coffee. I drink it while I check my messages. Then I open the window and water my small plants. It is a simple routine, but it helps me wake up and start the day calmly.", 7: "One thing I never skip is a morning walk. I usually go for about fifteen minutes before work, even if it's cold, because it wakes me up and helps me think. I also always make sure I have breakfast before I leave the house.", 8: "Every morning without fail I make a proper coffee and sit by the window for ten minutes before touching my phone. It's a small ritual, but it sets the tone for the whole day. After that I'll usually do a bit of stretching, and then the chaos begins. I've done it for years now, and I'm convinced it keeps me sane." },
      },
      {
        id: "p2-shop",
        part: 2,
        examiner: "Describe a shop or market you often visit. You should say: where it is; what it sells; how often you go there; and explain why you like it.",
        answers: { 6: "I want to talk about a market near my house. It is about ten minutes from my home by bike. The market sells fruit, vegetables, meat and fish. It also has some small shops with clothes and things for the house. I go there every weekend with my mother. We buy food for the week. I like this market because the food is fresh and cheap. The sellers are friendly. They often give us a small gift, like some herbs. The market is noisy and busy, but I feel happy there. It is my favourite place to shop. I think it is better than a supermarket because the people know us.", 7: "I'd like to talk about a local food market in my neighbourhood. It's only about a ten-minute walk from my flat, so it's very convenient. The market sells fresh fruit and vegetables, meat, fish and some homemade snacks, and there are a few stalls with clothes and household items too. I usually go there every Saturday morning to buy food for the week. Sometimes I meet friends there for breakfast at one of the small stalls, which makes the trip even more enjoyable. What I like most is the atmosphere. The sellers know their customers and often recommend what's best that day. The prices are much better than in supermarkets, and the produce is fresher. It's also a good way to support local people. It can get busy and a bit crowded, but I honestly enjoy it more than shopping in a big store. I would really miss it if it closed.", 8: "I'd like to talk about a Saturday farmers' market a short cycle ride from my flat. It's held in a small square behind the train station and has been running for years. There's a wonderful variety of stalls: organic vegetables, artisan bread, local honey, homemade cheese and a few people selling flowers and crafts. I try to go most weekends, though I don't always make it if I've had a hectic week. The atmosphere is relaxed and there's always someone playing music. It makes a mundane errand feel like a treat. I love it because the food is noticeably fresher than supermarket stuff, and you can actually talk to the people who grew it. They're happy to explain how to cook something or recommend what's in season. There's also a great little coffee stall, so I often end up sitting for half an hour watching the town wake up. It's a small thing, but it makes my weekend feel complete. I'd much rather support local growers than hand everything to a giant supermarket. Honestly, the bread alone is worth the trip." },
      },
      {
        id: "p3-onlineshop",
        part: 3,
        examiner: "Why do many people prefer to shop online today?",
        answers: { 6: "Many people prefer to shop online because it is easy and fast. They can buy things from home, and they do not need to carry heavy bags. Also, there are often good prices, and they can buy things from other countries. But sometimes they cannot see the product before they buy it.", 7: "I think convenience is the main reason. People can compare prices, read reviews and order something in minutes without leaving the house. Online shops also have a wider range of products, including things you can't find locally. The downside is that you can't try things on or check the quality before you buy, which sometimes leads to returns. Still, for most people, the time saved outweighs the risk.", 8: "Convenience, mostly. You can compare prices, check reviews and have something delivered to your door without fighting traffic or queues, and that's hard to beat after a long day. Online shops also stock a far wider range, so you can find niche items you'd never see in a small town. The risk, of course, is that you can't touch or try the product, which is why free returns have become such a big deal. But on balance, the time and money saved keep pulling people online. Even people like me, who prefer shops, end up ordering more than they'd like to admit." },
      },
      {
        id: "p3-neighbourhood",
        part: 3,
        examiner: "How can good neighbours make a neighbourhood better?",
        answers: { 6: "Good neighbours can make a neighbourhood better in many ways. They can help each other, for example when someone is sick or old. They can also look after children or pets. When people know each other, the area is safer because they watch the street. Also, neighbours can join together to clean the park or organise small events. So good neighbours make people feel happy and safe.", 7: "I think good neighbours make a huge difference to the feel of an area. If people know and trust each other, they look out for one another, which makes the street safer and more welcoming. They can also share small things like helping with parcels or watering plants. On a bigger scale, neighbours often work together on local projects, like cleaning up a park. That kind of community spirit gives people a real sense of belonging.", 8: "They can make an enormous difference, actually. On a practical level, neighbours who look out for each other make a street safer and more pleasant; someone waters your plants, takes in your parcels and keeps an eye on things. But the bigger effect is emotional. When you know the people around you, a city feels less anonymous and you get a real sense of belonging. Good neighbours also tend to organise little things, like street parties or a shared clean-up of the local park. It's those small interactions that turn a collection of flats into a community." },
      },
      {
        id: "p3-freetime",
        part: 3,
        examiner: "Do people have more free time now than in the past?",
        answers: { 6: "I do not think so. People today are very busy. They work long hours and they spend a lot of time on their phones. Also, they travel a long way to work every day. In the past, life was simpler and people had more quiet time at home. So I think people have less free time now.", 7: "That's a tricky question. On paper, technology and labour-saving machines should give us more free time, and in some ways they do. However, in practice many people work longer hours and are always connected to work through their phones, so it doesn't feel like free time. I think people today have more convenience but less rest. In the past, work finished at the end of the day and people could truly relax without checking messages.", 8: "It's tempting to say yes, because we have washing machines, supermarket deliveries and instant communication, but I'm not convinced. The boundaries between work and home have collapsed for lots of people, since you're expected to answer emails in the evening. Cities also mean longer commutes, which eat into the day. So while the chores take less effort, the pressure to be constantly available has replaced them. I'd say we have more convenience but less genuine rest than before. Some people do manage to prioritise leisure, but I don't think it's the general trend." },
      },
    ],
  },
  "health-sport-balance": {
    title: "Health, sport and balance",
    questions: [
      {
        id: "p1-exercise",
        part: 1,
        examiner: "How often do you exercise or play a sport?",
        answers: { 6: "I do not play a sport, but I walk every day. I walk to work and back, so that is about thirty minutes. At the weekend, I sometimes go swimming with my friends. I know I should exercise more, but I am often tired.", 7: "I try to exercise about three times a week. I go to the gym on Tuesdays and Thursdays, and at weekends I usually go for a long walk or a bike ride. I'm not a serious athlete, but I feel much better when I keep it up.", 8: "I aim for something most days, even if it's just a twenty-minute walk. I do a bit of strength training twice a week and I play badminton with friends on Sundays, which is more about laughing than winning. I've learned that consistency matters far more than intensity. If I miss a few days, I can feel it in my mood straight away." },
      },
      {
        id: "p1-sleep",
        part: 1,
        examiner: "How many hours do you usually sleep at night?",
        answers: { 6: "I usually sleep about seven hours a night. I go to bed at eleven and wake up at six. Sometimes I sleep less if I study late. On the weekend, I sleep more, maybe nine hours, because I am very tired.", 7: "I usually get around seven hours, maybe a bit less during the week. I try to be in bed by half past eleven, but some nights I end up scrolling on my phone for too long. At weekends I catch up a little, though I know that's not ideal.", 8: "Around seven hours, ideally eight. I'm in bed by eleven and usually up at seven, though I'll admit my phone sometimes steals an extra half hour. When I stick to a regular routine I sleep much better, so I try not to stay up late even at weekends. Quality matters more than quantity, and a dark, cool room makes all the difference." },
      },
      {
        id: "p1-healthyfood",
        part: 1,
        examiner: "What food do you eat to stay healthy?",
        answers: { 6: "I eat a lot of vegetables and fruit. I also eat rice, fish and chicken. I try not to eat too much sugar or fast food. I drink water instead of soft drinks. Sometimes I eat cake, but not every day.", 7: "I try to eat plenty of vegetables and fruit, and I usually have rice or noodles with some protein like chicken or fish. I've cut down on sugary drinks and fried food, which has made a noticeable difference. I still treat myself at the weekend, though.", 8: "I try to keep things simple: lots of vegetables, some lean protein like fish or chicken, and wholegrains instead of white rice where I can. I've cut back on fizzy drinks and late-night snacks, which has made a noticeable difference to my energy. I'm not strict about it, though. I still enjoy cake at the weekend, because life's too short to be miserable." },
      },
      {
        id: "p2-sport",
        part: 2,
        examiner: "Describe a sport or healthy activity you enjoy. You should say: what it is; when you started it; how often you do it; and explain why you enjoy it.",
        answers: { 6: "I want to talk about swimming. It is my favourite sport. I started to learn swimming when I was ten years old, because my parents wanted me to be safe in the water. Now I go to the pool about once a week, usually on Saturday morning. I swim for about forty minutes. I like swimming because it is good for my body and it is not too hard for my knees. Also, when I swim, I do not think about my work or my problems. I just feel the water and relax. After swimming, I always feel fresh and happy. I think it is a very good way to stay healthy.", 7: "I'd like to talk about badminton, which is the sport I enjoy most. I started playing about three years ago, when a friend invited me to join a local club. At first I was terrible, but I quickly got hooked. I play once a week, usually on Sunday mornings, and sometimes twice if I have time. What I like about it is that it's fast and fun, and you get a really good workout without feeling like you're exercising. It's also very social, because I've met a lot of friendly people at the club. Another thing is that it's quite cheap compared with going to a gym. We just split the cost of the court between four people. I'd recommend it to anyone who wants to be active without it feeling like a chore. I always come home feeling energetic and in a good mood. It's become an important part of my week.", 8: "I'd like to talk about running, which has become the backbone of my week. I started about four years ago, when I was going through a stressful period at work and a friend suggested we sign up for a ten-kilometre race. Initially I could barely run for five minutes without gasping, but I stuck with it. Now I run three or four times a week, usually early in the morning along the river near my flat. What I love about it is that it's just me and my thoughts. No phone, no music sometimes, just the rhythm of my breathing. It keeps me fit, obviously, but the real benefit is mental. I've never once finished a run and regretted it. It has also taught me a lot about discipline and patience. It's also been a great way to explore the city, since I've discovered paths and parks I never knew existed. These days I actually look forward to it, which is something I never thought I'd say. Even on rainy mornings, the satisfaction afterwards outweighs the struggle. I'd say it's the single best habit I've ever picked up." },
      },
      {
        id: "p3-busyhealth",
        part: 3,
        examiner: "Why do some people find it hard to stay healthy in a busy city?",
        answers: { 6: "I think people in big cities are very busy. They work long hours, so they do not have time to cook healthy food. They often eat fast food because it is quick. Also, they travel a long time to work, so they are tired and do not want to exercise. Life in the city is also stressful, and people sleep less. So it is hard for them to stay healthy.", 7: "There are several reasons. For one thing, city life is expensive and fast, so people rely on takeaways and fast food because they're cheap and quick. Commuting also eats up a lot of time, which leaves little energy for cooking or exercise. On top of that, long working hours and constant stress make it tempting to just collapse on the sofa. I think it's more about time and pressure than a lack of knowledge.", 8: "I think it's largely a question of time and pressure. In a busy city, people often commute for an hour each way and work long hours, so by the time they get home, cooking a proper meal or going for a run feels like too much effort. Fast food is cheap, convenient and everywhere, which makes it the easy choice. Add financial stress and the constant temptation of socialising after work, and healthy habits slip down the list. It's not that people don't know what's good for them; it's that the environment makes the unhealthy option so much easier." },
      },
      {
        id: "p3-sportskills",
        part: 3,
        examiner: "Should schools give children more time for sport and exercise?",
        answers: { 6: "Yes, I think so. Children need to move and play every day. Sport is good for their health and it helps them grow strong. It also teaches them to work in a team and to follow rules. Many children sit at their desks all day, so they need exercise. I think schools should give more time for sport.", 7: "Yes, I think schools should definitely give children more time for sport. Children have a lot of energy and they need physical activity to stay healthy and concentrate in class. Sport also teaches teamwork, discipline and how to lose gracefully, which are valuable life lessons. Of course, nobody expects every child to be a star athlete, but at least everyone should have a chance to enjoy being active. So it should be a priority, not the first thing to be cut.", 8: "Yes, absolutely. Children spend so much of the day sitting still, and the health benefits of regular exercise are well documented. But I think the bigger point is what sport teaches: teamwork, resilience, how to win and lose gracefully, and how to look after your body. Those lessons stay with you far longer than the rules of a sport. It shouldn't be only about competition, either; schools should offer things like dance or swimming so that every child can find something they enjoy. Cutting physical education to make room for more academic lessons is honestly short-sighted." },
      },
      {
        id: "p3-healthtech",
        part: 3,
        examiner: "How might technology change the way people look after their health?",
        answers: { 6: "I think technology will help people look after their health in many ways. For example, smart watches can count the steps and check the heart. People can also use apps to remember their medicine or to exercise at home. In the future, they may even see a doctor on video. So technology can make health care easier and faster, but people still need to use it carefully.", 7: "Technology is already changing health care in quite significant ways. Smart watches can monitor your heart rate and sleep, and apps can remind you to take medication or keep track of your diet. I think telemedicine will become much more common too, because it saves people time and travel. The risk, though, is that people might rely too much on gadgets instead of seeing a real doctor. So it's a helpful tool, but it shouldn't replace professional care.", 8: "I think it's already happening, and it will accelerate. Wearables can track everything from sleep quality to heart rhythm and flag problems before you notice them, which is a real shift towards prevention rather than cure. Apps and online consultations are making it much easier for people in remote areas to get advice. The downside is that all that data raises privacy questions, and there's a risk people become obsessed with their metrics instead of listening to their bodies. So I think technology will be a brilliant assistant, but doctors, and common sense, will still be essential." },
      },
    ],
  },
  "study-school-future": {
    title: "Study, school and future plans",
    questions: [
      {
        id: "p1-subject",
        part: 1,
        examiner: "What subject did you enjoy most at school?",
        answers: { 6: "My favourite subject at school was English. I liked it because it was interesting, and I was good at it. My teacher was friendly and she helped me a lot. I also liked reading stories in English. Now English is very useful for my work.", 7: "The subject I enjoyed most was history. I liked it because it felt like a collection of stories rather than just facts and dates. My teacher was very passionate and told the lessons like a drama. It also made me interested in other cultures and how societies change.", 8: "Without a doubt, it was literature. I loved getting lost in stories and arguing with the teacher about what the author really meant. Our teacher had this way of making even a dusty poem feel relevant, and she never cared about the right answer as long as you could back up your opinion. It taught me to read critically and to write clearly, which I use every single day now." },
      },
      {
        id: "p1-studyalone",
        part: 1,
        examiner: "Do you study better alone or with friends?",
        answers: { 6: "I study better alone. When I study with friends, we talk a lot and we do not finish our work. Alone, it is quiet, so I can think and remember things. But sometimes I ask a friend when I do not understand something. Then we explain it to each other.", 7: "It depends on the task, really. If I'm revising for an exam, I prefer to study alone because I can concentrate better and work at my own pace. But for projects or discussing ideas, I find studying with friends much more useful. So I'd say a mix works best for me.", 8: "Honestly, it depends on what I'm doing. For anything that needs deep focus, like revising for an exam or writing, I'm far more productive on my own, because groups tend to turn into long coffee breaks. But when I'm trying to understand a difficult concept, explaining it to someone else or hearing their take on it is invaluable. So I use a mix: solo work for the heavy lifting, and friends for testing my understanding." },
      },
      {
        id: "p1-futurelearn",
        part: 1,
        examiner: "What is one thing you want to learn in the future?",
        answers: { 6: "I want to learn how to drive a car in the future. I think it is useful for work and for my family. I also want to learn how to cook some special dishes from my country. I like to learn new things, and I think these skills will make my life easier.", 7: "One thing I'd love to learn is sign language. I've always thought it would be useful, and it's a great way to communicate with more people. I also want to improve my coding skills, since I think they're useful in almost any job now. I'm not sure when I'll start either of them, but they're definitely on my list.", 8: "I'd really like to learn to play the piano properly. I've dabbled a bit on a friend's keyboard, but I've never had proper lessons, and I'd love to be able to play a few pieces without looking at my hands. Aside from that, I want to get my head around basic data analysis, because it comes up more and more in my work. Both would stretch my brain in different ways, which is the appeal really." },
      },
      {
        id: "p2-teacher",
        part: 2,
        examiner: "Describe a teacher or class that helped you a lot. You should say: who the teacher was or what the class was; what you learned there; how it helped you; and explain why you remember it.",
        answers: { 6: "I want to talk about my English teacher in high school. Her name was Miss Lan. She was a very kind woman, and she loved her job. I learned English with her for three years. She was not only a teacher, but also a friend to us. She always smiled and told us that mistakes are a part of learning. In her class, we did not only learn grammar. She taught us to speak with confidence, and she helped us write stories. I was shy in the beginning, but she always said nice things about my work. That helped me a lot. I remember her because she changed my life. Now my job needs English, and I still think about her.", 7: "I'd like to talk about my chemistry teacher in secondary school, Mr. Nam. He was strict but very fair, and you could tell he genuinely enjoyed the subject. In his class, I learned much more than chemical equations. He taught us how to think through problems step by step and to always check our work. He also encouraged us to ask questions, even the silly ones. He also had a funny way of explaining things with everyday examples, like cooking and cleaning, which made everything easier to remember. I was quite shy at the time, but he pushed me to present in front of the class, and that gave me a lot of confidence. I think that's why I still remember him; he showed me that I could be good at a difficult subject if I worked at it. We used to joke that his lessons were better than TV. I'd never have chosen science without his lessons.", 8: "The person who comes to mind is my history teacher in secondary school, Mr. Barnes. He was a gruff man with a dry sense of humour, but his lessons were absolutely riveting. He never made us memorise dates; instead, he taught us to read sources critically and to ask whose version of events we were getting. I think that's where my interest in how the world works really began. He also taught me to structure an argument, which has served me in every job I've had since. I remember him because he treated us like young adults and expected real opinions, which was refreshing at that age. When I was struggling with my final essay, he gave up a lunch break to go through it with me line by line. I think the best teachers give you lessons you don't even realise you're learning at the time. I'd love to tell him what I do now, because it's thanks to him. I only wish I had thanked him properly when I had the chance. To this day, I still think of his advice whenever I have to write something important." },
      },
      {
        id: "p3-studyblocks",
        part: 3,
        examiner: "Is it better to study for a long time or in short blocks?",
        answers: { 6: "I think it is better to study in short blocks. If you study for too long, your brain gets tired and you cannot remember anything. Short breaks help you rest and think again. For example, I study for one hour and then I rest for ten minutes. I think this way is better for me than studying all night.", 7: "I think short blocks are usually better. Most people can only concentrate properly for forty-five minutes or an hour, so studying for five hours straight is often a waste of time. If you take a short break every hour, you stay fresh and remember more. That said, sometimes you need a longer session for real projects, so I'd say it depends on what you're doing. The quality of your focus matters more than the number of hours.", 8: "I'm a firm believer in short, focused blocks, ideally around forty-five minutes with a proper break. I've seen a huge difference in my own life: if I study for hours on end, I start reading the same page three times without taking anything in. Breaking it up keeps my attention sharp and makes revision feel less daunting. That said, some tasks, like writing or a big project, need longer stretches of concentration once you're in the flow. So the ideal is to mix the two and stay honest about whether you're actually concentrating." },
      },
      {
        id: "p3-practical",
        part: 3,
        examiner: "Should students learn more practical skills at school?",
        answers: { 6: "Yes, I think students should learn more practical skills. Some subjects like maths and history are useful, but students also need real-life skills. They should learn how to cook, how to save money and how to fix simple things. These skills help them when they live alone or get a job. So I think schools should teach both serious subjects and practical skills.", 7: "Yes, I think there's room for more practical skills. Academic subjects are valuable, but students often leave school without knowing how to manage their finances, cook a healthy meal or do basic DIY. Those are skills they'll use every day. Ideally, schools would teach both, maybe by making practical lessons more regular instead of once a term. That would prepare them for life after exams, which is the point of education really.", 8: "I think schools should definitely give practical skills more prominence, though not at the expense of academic subjects. There's no denying that many young people leave school unable to cook a proper meal, manage a budget or understand how a mortgage works, and those are things they'll need immediately in adult life. These lessons could be woven into existing subjects instead of crammed in as an extra. I think it's about preparing students for the real world, not just for the next exam, and practical skills are a huge part of that." },
      },
      {
        id: "p3-onlineschools",
        part: 3,
        examiner: "How will online learning change schools in the future?",
        answers: { 6: "I think online learning will change schools a lot. In the future, students may stay at home and study on their computers more. They can learn at their own speed, and they can find many videos and lessons. Teachers will help them when they have problems. I think this is good, but students also need to meet their friends at school. So schools will still be important.", 7: "I think online learning will change schools quite a lot, but it won't replace them. In the future, students might do more independent study at home using videos and online materials, and teachers will spend more time supporting small groups. That could be really good because everyone can work at their own pace. However, children also need to socialise and learn to work with others, so schools will still be important for that. So I think the future will be a blend of online and in-person learning.", 8: "I think it will reshape schools, but not make them obsolete. The obvious advantage of online learning is flexibility: students can review lessons at their own pace and access resources from anywhere. I suspect we'll see more blending, where some lessons are delivered online and classroom time is used for discussion and hands-on work. That's more efficient. But children also need to socialise, form friendships and learn together, and that's hard to replicate through a screen. So I expect schools to become more like community hubs where kids come for the human side of education and do more of the knowledge work online." },
      },
    ],
  },
  "holidays-places-food": {
    title: "Holidays, places and food",
    questions: [
      {
        id: "p1-holiday",
        part: 1,
        examiner: "What is your favourite way to spend a holiday?",
        answers: { 6: "My favourite way to spend a holiday is to stay at home with my family. I sleep late and eat nice food. Sometimes we go to a park or to the beach for one day. I do not like to travel too much, because it is tiring. I just want to rest and enjoy time with my family.", 7: "My favourite holiday is probably a relatively short trip to a town near the coast. I like having two or three days to explore, eat nice food and walk around without a tight plan. I don't need a busy schedule; for me, a good holiday is mostly about relaxing and seeing something different.", 8: "My favourite way is probably a few days in a quiet coastal town, with no tight itinerary. I like walking around, discovering a nice cafe and just letting the day unfold. I'd rather spend a long weekend that way than a week rushing between sights. For me, a good holiday is about slowing down." },
      },
      {
        id: "p1-beachmountain",
        part: 1,
        examiner: "Do you prefer the beach or the mountains?",
        answers: { 6: "I prefer the beach. I like to swim and play in the water. The weather is often warm and sunny, so I feel happy. I also like to sit on the sand and eat ice cream. But the mountains are nice too, because the air is fresh and quiet.", 7: "I'd say the beach, though it's close. I love being near the water and listening to the waves; it instantly makes me feel calm. The mountains are beautiful, especially in autumn, but if I have to choose, I'd pick a long walk on the sand with a book.", 8: "The beach, without a doubt. There's something about the sound of the sea that makes my shoulders drop instantly. I love going for an early swim before anyone else is around. That said, the mountains have their charm, especially in autumn, and I do enjoy a good hike, but if I only had one day free, I'd head straight for the coast." },
      },
      {
        id: "p1-travelfood",
        part: 1,
        examiner: "What food do you like to eat when you travel?",
        answers: { 6: "When I travel, I like to eat local food. For example, when I go to the beach, I always eat seafood. It is very fresh and delicious. I also like street food, because it is cheap and you can see how they cook it. Trying new food is one of my favourite parts of travelling.", 7: "I always try to eat whatever is local. When I go to the coast, that means fresh seafood and small beach restaurants. I also love street food because it's cheap, quick and usually the most authentic thing you can find. I think trying the local food is half the experience of travelling.", 8: "I make a point of eating whatever the local people eat. If I'm by the coast, it'll be whatever fish came in that morning, cooked simply at a tiny family restaurant. I also gravitate towards street food, because it's cheap, honest and you can watch it being made right in front of you. Honestly, some of my favourite travel memories are meals that cost almost nothing." },
      },
      {
        id: "p2-futuretrip",
        part: 2,
        examiner: "Describe a holiday or trip you would like to take in the future. You should say: where you want to go; who you want to go with; what you want to do there; and explain why you want this trip.",
        answers: { 6: "I would like to go to Japan one day. I want to go there with my best friend. We both like Japanese food and culture, so we think it will be a great trip. I want to visit Tokyo and Kyoto. I want to see the old temples and the modern streets. I also want to try sushi and ramen, and I want to take photos of the cherry trees. I want this trip because it is very different from my country. I have seen Japan in films and on TV, and it always looks beautiful. I think it will be exciting and I will learn a lot. I hope we can save enough money next year and go together.", 7: "There are many places I'd like to visit, but if I had to pick one, I'd choose Iceland. I'd go with my partner, because we both love nature and neither of us has been there before. We'd hire a car and drive along the coast, stopping at waterfalls and hot springs, and we'd love to see the northern lights. I think it would be an amazing trip because it's completely different from anywhere we've been. The scenery looks breathtaking, and it would be a nice mix of adventure and relaxation. We'd probably go in winter to see the snow and the lights, even though it will be very cold. I'd also love to try the local food, especially the fresh fish. The only problem is that it's quite expensive, so we'll need to save for a while. It's definitely a trip I'm determined to make in the next few years.", 8: "I've always wanted to visit New Zealand, and I'd love to go with my two closest friends. We'd start in the South Island and hire a campervan, then just drive wherever takes our fancy. Ideally we'd split our time between hiking in the mountains and relaxing by the lakes, and maybe do a bit of stargazing, since the skies there are famously clear. I think the main reason I want this trip is that it feels like the opposite of my day-to-day life: open roads, incredible scenery and no schedule. It's also a place that suits our group really well, because we all enjoy the outdoors and we're happy roughing it a bit. It's expensive to get there, but that makes it feel like a proper adventure. I've been putting money aside for it for a while now. We often joke about who will be in charge of the playlist. Honestly, I'd be happy just to sit by a lake with a cup of coffee and no phone signal. It's something I really hope we'll make happen in the next couple of years." },
      },
      {
        id: "p3-whytravel",
        part: 3,
        examiner: "Why do many people travel to other countries?",
        answers: { 6: "Many people travel to other countries because they want to see new things. They can visit famous places and try new food. Also, they want to relax and have a good time with their family. Some people travel to learn about history or to practise a language. So travel is interesting and exciting, and it gives people good memories.", 7: "I think people travel for a mix of reasons. For many, it's simply about relaxation and escaping the routine, especially if they have stressful jobs. Others want to experience different cultures, food and landscapes that they can't find at home. Young people often travel to see the world and learn about themselves. And nowadays, social media gives people lots of ideas for places to go. I think travel has become easier and cheaper too, which makes it much more common than before.", 8: "There's no single reason. Some people travel simply to switch off and escape their routine, especially if work is stressful. Others are driven by curiosity, wanting to experience different food, languages and ways of life they simply can't get at home. For younger people it's often about broadening their horizons and learning to be independent. And I think social media plays a part now, because everyone sees stunning photos of distant places and wants to experience them. Travel has also become far more affordable, which puts it within reach of ordinary people." },
      },
      {
        id: "p3-tourism",
        part: 3,
        examiner: "How has tourism changed small towns and beaches?",
        answers: { 6: "Tourism has changed small towns and beaches in good and bad ways. It brings money to the area, so local people can open shops, restaurants and hotels. That means more jobs for young people. But sometimes the beaches become very busy and dirty. The houses also become expensive, because tourists rent them. So I think tourism helps the economy, but it can also bring problems.", 7: "I think tourism has changed them in both positive and negative ways. On the one hand, it brings money and jobs, so small towns can keep their shops and cafes open. On the other hand, popular beaches can get overcrowded, and house prices go up because of holiday rentals. Some towns lose their original character because everything is designed for tourists. It's a balance, and I think local governments need to manage it carefully.", 8: "It's a double-edged sword, really. Tourism pumps money into local economies, creates jobs and helps small towns preserve their shops and heritage. But it can also swell populations in summer to the point where locals can't park, rents soar because flats become holiday lets, and the place loses the very character people came for. Beaches can suffer from litter and erosion too. So I think it's about managing tourism rather than rejecting it, with caps, local taxes and rules that protect the town's identity. Some places are waking up to that, but many still haven't." },
      },
      {
        id: "p3-travelbooks",
        part: 3,
        examiner: "Do people learn more from travel or from books?",
        answers: { 6: "I think people learn more from travel, because they can see and feel things. In a book, you only read about a place, but when you travel, you meet people and try food. You also learn to solve problems, for example when you lose your way. Books are useful too, because they give you information before the trip. But I think real experience teaches more.", 7: "I think both are useful, but in different ways. Books give you background information and a deeper understanding of history or culture, while travel gives you real experience and emotions that you remember better. For example, you can read about a temple, but standing there feels completely different. So ideally, you'd read first and then travel to see it. If I had to choose one, I'd say travel teaches you more about the world and yourself.", 8: "I'd say they teach different things, and ideally you'd use both. Books give you context and depth: you can understand the history, politics and culture of a place in a way that a short visit never could. But travel teaches you how things actually feel, which no book can replicate. You learn to navigate unfamiliar situations, communicate across language barriers and see how other people really live. I think travel also builds empathy and independence in a way reading alone doesn't. So if I had to pick the one that changes you most, it's probably travel, but the combination is far more powerful than either on its own." },
      },
    ],
  },
  "neighbourhood-weather-nature": {
    title: "Neighbourhood, weather and nature",
    questions: [
      {
        id: "p1-weather",
        part: 1,
        examiner: "What do you like about the weather in your area?",
        answers: { 6: "I like the weather in my area because it is usually warm and sunny. In summer it is hot, but I can go to the park with my friends. In winter it is a little cold, but I like that too.", 7: "I really like that the weather here is fairly mild all year round. Summer can get quite hot, but spring and autumn are lovely, with blue skies and a cool breeze. It means I can spend a lot of time outdoors without worrying about rain.", 8: "What I appreciate most is how gentle the climate is here. We get four proper seasons, but nothing too extreme. Spring and autumn are absolutely gorgeous, with crisp mornings and warm afternoons, so I can cycle to work or eat lunch outside without checking the forecast. The summer heat can be a bit much, but I would take that over endless rain any day." },
      },
      {
        id: "p1-greenspace",
        part: 1,
        examiner: "Is there a lot of green space near your home?",
        answers: { 6: "Yes, there is a small park near my home. It is about ten minutes on foot. There are many trees and a playground for children. I often go there to walk, so I am happy about it.", 7: "Yes, actually there is quite a lot. There is a park just at the end of my street, and a bigger one with a lake about fifteen minutes away. I often go for a walk there in the evening to relax after work.", 8: "Yes, luckily there is plenty. There is a small park right around the corner, and a much bigger one with a lake and a running track about ten minutes away by bike. It is one of the main reasons I like this area, because you never feel too far from a bit of greenery." },
      },
      {
        id: "p1-walkdrive",
        part: 1,
        examiner: "Do people in your area walk more or drive more?",
        answers: { 6: "I think people in my area drive more. Most families have a car, and they use it to go to work and to the shops. But some young people walk or ride a bike when the place is near.", 7: "It is a mix, really. Most people still drive to work because the buses are not very frequent, but you see a lot of people walking or cycling in the evening and at the weekend. In the town centre, walking is definitely more common.", 8: "To be honest, it is mostly cars. The public transport is not great, so most people rely on their cars for the daily commute. Having said that, you do see a lot of families out walking at the weekend, and cycling has become much more popular since they built the new bike lanes." },
      },
      {
        id: "p2-weatherplans",
        part: 2,
        examiner: "Describe a time the weather changed your plans. You should say: when it was; what the weather was like; what you planned to do; and explain what you did instead.",
        answers: { 6: "I remember one time last summer. I planned to go to the beach with my friends. We wanted to swim and have a picnic. But in the morning the weather was very bad. It was raining and very windy. So we could not go to the beach. We were sad, but we decided to go to a cafe near my house. We drank hot coffee and talked for a long time. Then we watched a film at my home. My friend also brought a card game, and we played it together. Everyone laughed a lot. So the day was not bad at all. Now I always check the weather before I make a plan.", 7: "I remember a trip last spring when the weather really ruined our plans. A group of friends and I had planned to go hiking in the hills about an hour from the city. We left early in the morning, and the forecast said it would be sunny. But by the time we arrived, the sky had turned grey and it started to pour with rain. We did not have proper rain jackets, so we had to give up on the hike. Instead, we drove to a small town nearby and spent the afternoon in a cosy little cafe. We had hot soup and played cards, and to be honest, it turned into a really nice day. Later we walked around a local museum and took some funny photos in the rain. It taught me to always check the weather forecast twice before a trip.", 8: "A few summers ago, my friends and I decided to spend a Saturday camping by a lake about two hours from the city. We had packed everything, the tent, the food, even a little portable speaker. The forecast had promised clear skies, so we set off in high spirits. However, as we got closer, the sky turned an ominous grey and the wind picked up. Within minutes it was absolutely bucketing down, and setting up a tent in that was a complete nightmare. After about half an hour of struggling, we admitted defeat, packed up and drove to a nearby town. We ended up in this tiny family-run restaurant, where we had the most amazing homemade soup and played cards until it got dark. The owner even gave us some extra bread on the house. Strangely enough, it is one of my favourite memories, because we laughed so much. We still joke about how the weather won that day. It definitely taught me to check the forecast twice before heading out." },
      },
      {
        id: "p3-countryside",
        part: 3,
        examiner: "Why do some people prefer to live in the countryside?",
        answers: { 6: "I think some people like the countryside because it is quiet. In the city there is a lot of noise and traffic, but in the countryside the air is clean. Also, there are more trees and animals. People can grow food and have more space. So the countryside is good for a slow life.", 7: "There are several reasons, I think. The main one is the peace and quiet. Cities are crowded and noisy, so the countryside offers a slower pace of life and cleaner air. People also get more space, such as a garden or a bigger house, for much less money. And some people just prefer being close to nature and knowing their neighbours well.", 8: "I think it mostly comes down to lifestyle. In the countryside you get clean air, open space and a real sense of community, which people start to value more as cities get more crowded. Housing is far more affordable too, so you can have a garden and an extra room without spending a fortune. On top of that, some people simply do not enjoy the constant noise and rush of city life, and they are happy to trade convenience for peace and quiet." },
      },
      {
        id: "p3-cleancities",
        part: 3,
        examiner: "What can people do to keep their cities clean?",
        answers: { 6: "People can do many things. First, they should not throw rubbish on the street. They can use the rubbish bins. Second, they can recycle plastic, paper and glass. Also, we can use fewer plastic bags. If every person helps a little, our city will be clean and nice to live in.", 7: "Well, I think there are a few simple things. First, people should avoid littering and always use the bins, and recycling at home makes a big difference. Local communities can also join clean-up days in their area. On top of that, we should reduce the use of single-use plastic. But I think the government has to help too, by putting enough bins around and keeping the streets tidy.", 8: "Honestly, a lot of it comes down to everyday habits. If people stop littering, recycle properly and cut down on single-use plastic, that already makes a huge difference. Communities can also organise regular clean-up days, which kind of sets a good example for everyone else. That said, individual effort only goes so far, so the local government needs to make it easy, with frequent bins, regular street cleaning and real fines for fly-tipping. If the system makes the right thing convenient, people usually do it." },
      },
      {
        id: "p3-climate",
        part: 3,
        examiner: "How might climate change affect daily life in the future?",
        answers: { 6: "I think climate change will change many things. The weather will be hotter, and there will be more heavy rain. Some cities may have less water. Also, food may be more expensive because farms will have problems. So we will need to use less energy and be more careful. I think life will be harder for many people.", 7: "I believe it will affect our daily lives in many ways. Summers will probably be much hotter, so people may stay indoors more and use more air conditioning. We might also see more floods and storms, which can damage roads and homes. I think food prices may go up as farming gets harder. So governments and people will have to adapt, for example by saving water and planning cities better.", 8: "I think the effects will be very noticeable, even on ordinary things. Summers could become unbearable in some places, pushing people to change how they work and travel, and extreme weather like floods and heatwaves could disrupt transport and power supplies. On the economic side, food prices will probably rise as farming becomes harder. What worries me most is that the poorest people will feel it first, so cities will need to adapt, with better drainage, more trees and more energy-efficient housing. Realistically, it will change where and how we live, not just the thermometer." },
      },
    ],
  },
  "music-films-freetime": {
    title: "Music, films and free time",
    questions: [
      {
        id: "p1-music",
        part: 1,
        examiner: "What kind of music do you like?",
        answers: { 6: "I like pop music and some rock music. I listen to it every day. I usually listen to it on my phone when I go to work. It makes me happy, and it helps me relax after a long day.", 7: "I like a wide range of music, but I mostly listen to pop and rock. It depends on my mood. When I am tired, I choose something calm, like acoustic music, and when I want energy, I put on some rock. I listen on my phone on the way to work.", 8: "I have quite eclectic taste, to be honest. I grew up on rock, so that always has a special place for me, but these days I listen to a lot of indie folk and a bit of jazz. It really depends on my mood. In the morning I prefer something quiet and acoustic, whereas in the evening I like something with a bit more energy. I have a playlist for almost every situation." },
      },
      {
        id: "p1-cinema",
        part: 1,
        examiner: "Do you prefer watching films at home or at the cinema?",
        answers: { 6: "I prefer watching films at home. It is cheaper, and I can sit on my sofa and eat my own food. But sometimes I go to the cinema with my friends because the screen is very big and the sound is good.", 7: "It depends on the film, really. For a big action film I prefer the cinema, because the big screen and the sound make it much more exciting. But for most films, I would rather stay at home. It is cheaper, I can pause it when I want, and I can make my own snacks.", 8: "Honestly, I lean towards staying at home these days. The tickets have got so expensive, and at home I can pause the film, make a proper cup of tea and sit on the sofa in my pyjamas. That said, for something really cinematic, like a big blockbuster, nothing beats the big screen and the surround sound. It is more of an occasion, and I like going with friends." },
      },
      {
        id: "p1-friends",
        part: 1,
        examiner: "What do you do with friends in your free time?",
        answers: { 6: "In my free time, I often meet my friends. We usually go to a cafe and talk. Sometimes we go to the cinema or play games at home. At the weekend, we sometimes cook together. It is very nice because we can share our news and laugh.", 7: "It varies. Most of the time we meet up at a cafe and just chat for hours. At the weekend we sometimes go to the cinema or play board games at someone's flat. If the weather is nice, we like to walk around the park or try a new restaurant together.", 8: "It really depends on the week. A lot of the time we just meet up for coffee and catch up, because everyone is pretty busy during the week. At the weekend, though, we might go for a long walk, try out a new restaurant or have a games night at someone's flat. Occasionally we go to a concert or the cinema. It is less about the activity and more about having a proper catch-up." },
      },
      {
        id: "p2-film",
        part: 2,
        examiner: "Describe a film or song that you remember well. You should say: what it is; when you first saw or heard it; what it is about; and explain why you remember it.",
        answers: { 6: "I want to talk about a film called Titanic. It is a very famous film. I first saw it when I was a child, with my family at home. The film is about a big ship and two young people who fall in love. The ship hits an iceberg and sinks in the sea. I remember it because it was very sad. I cried a lot at the end. I also liked the music in the film. The actors were very good, and the story was easy to follow. I still watch it sometimes, and I always remember that evening with my family.", 7: "I would like to talk about a film called The Pursuit of Happyness. I first saw it about five years ago at a friend's house on a rainy evening. It is about a father who loses his job and his home, but he keeps fighting to build a better life for his son. He takes an unpaid job at a company, and things are extremely hard for them, but he never gives up. I remember it so well because it was really emotional. I was almost in tears several times, and it made me think about my own problems differently. The acting was fantastic too. The story is based on a true story as well, and that made it even more powerful. Whenever I feel tired or stressed, I think about that film and it gives me a boost. I recommend it to anyone who needs some motivation.", 8: "The film I remember most vividly is probably a Japanese animated film called Spirited Away. I first saw it as a teenager at a friend's house, and I was completely blown away. The story follows a young girl called Chihiro who stumbles into a magical world of spirits and has to work in a bathhouse to save her parents, who have been turned into pigs. It sounds strange, and it is, but it is beautifully told. It is about growing up, finding courage and holding on to who you are. I remember it so well because the animation was unlike anything I had seen before. Every frame looks like a painting, and the music is hauntingly beautiful. Even though I have seen it several times, it still moves me, and I still notice new details. I also watched it again recently with my younger cousin, and she loved it just as much, which was lovely to see. It has become a bit of a tradition for us. It is the kind of film that stays with you long after the credits." },
      },
      {
        id: "p3-foreignfilms",
        part: 3,
        examiner: "Why do people enjoy watching films from other countries?",
        answers: { 6: "I think people like foreign films because they are interesting and new. They can see different places, food and cultures. Also, the stories are sometimes different from the films in their own country. People can learn about the world and hear other languages. So foreign films are a good way to learn and enjoy at the same time.", 7: "Well, I think one reason is curiosity. People want to see how life looks in other countries, and films show places, food and customs that are new to them. Also, foreign films often tell stories in a different way from the films at home, so they can be more interesting. Some people also like hearing another language and learning a bit about it, even if they use subtitles.", 8: "I think it is mainly about seeing the world through someone else's eyes. Films from other countries offer a window into different cultures, but they also show that people everywhere deal with the same emotions, like love, family or worry. On top of that, the style of storytelling can be very different, which makes it refreshing if you are tired of the usual formula. A lot of people also enjoy the challenge of hearing another language, even with subtitles. For me, it is one of the easiest ways to broaden your horizons without leaving the sofa." },
      },
      {
        id: "p3-musicages",
        part: 3,
        examiner: "Do young people and older people like the same music?",
        answers: { 6: "No, I think they usually like different music. Young people often like pop, rap and dance music, because it is popular on the internet. Older people usually listen to music from their own time, for example old pop or traditional songs. But sometimes both groups like some old songs, because good music is for everyone.", 7: "Generally, no, but it is not completely separate. Young people tend to listen to whatever is popular at the moment, like pop, rap or electronic music, while older people often stick to the music they grew up with. That said, there is definitely some overlap. Some classic songs are loved by every generation, and many young people discover their parents' music and actually enjoy it.", 8: "I would say mostly not, though there is more overlap than you might think. Young people are usually drawn to what is current, like pop, rap or electronic music, while older generations often hold on to the music of their youth. Part of that is nostalgia, and part of it is that music becomes tied to a certain period of your life. However, great songs do travel across generations. You often see grandparents and teenagers singing along to the same classic tracks, and social media has actually helped revive a lot of older music among young listeners." },
      },
      {
        id: "p3-artsschool",
        part: 3,
        examiner: "Should schools give students more time for art and music?",
        answers: { 6: "Yes, I think so. Art and music are good for students. They help children be creative and express their feelings. Also, after many hours of maths and English, students need some time to relax. Music and art can make school more fun. So I think schools should give more time to these subjects.", 7: "Yes, I think they should. Art and music help students be creative and express themselves, and not every child is good at academic subjects. These lessons also give them a break from exams and pressure. Some people think these subjects are less important, but actually they can build confidence and teamwork. So I think schools should give them more time.", 8: "I definitely think so, within reason. Creative subjects are not just a nice extra; they teach students to think laterally, to take risks and to express themselves, which are valuable skills in any job. They also give children a way to deal with stress, and for some students they are the only lesson where they truly shine. Of course, nobody is suggesting we drop the core subjects, but cutting art and music to a bare minimum is a false economy. A good balance is what really matters." },
      },
    ],
  },
  "technology-online-life": {
    title: "Technology and online life",
    questions: [
      {
        id: "p1-phonehours",
        part: 1,
        examiner: "How many hours a day do you use your phone?",
        answers: { 6: "I use my phone for about four or five hours a day. I use it to talk to my friends and check social media. I also use it for music and for work. Sometimes I think it is too much, so I try to put it down in the evening.", 7: "Honestly, probably around four or five hours a day. A lot of that is for work, such as checking emails and messages, but I also spend quite a bit of time on social media and watching videos. I have started using the phone's screen time report, and I was quite surprised by the number, so I try to leave it in another room in the evening.", 8: "If I look at my screen time report, it is honestly a bit embarrassing, probably four or five hours on a typical day. A fair chunk of that is work related, answering emails and messages, but I also lose track of time scrolling through social media. I have started setting limits and charging my phone outside the bedroom, which has made a real difference. Still, it is something I am trying to be more mindful about." },
      },
      {
        id: "p1-app",
        part: 1,
        examiner: "What app do you use most often?",
        answers: { 6: "I use a messaging app most often. I think it is called Zalo. I use it to talk to my family and my friends. I send messages, photos and voice messages. It is very easy and it is free. I also use it to make video calls with my parents.", 7: "The app I use most is probably a messaging app, like WhatsApp. I use it all day to chat with friends and family, and I am in several group chats. It is just so convenient, because you can send texts, photos and voice notes in one place. I also use a banking app quite a lot.", 8: "It would have to be WhatsApp, without a doubt. I use it for everything, from quick messages and voice notes to group chats with friends and colleagues. What I like is that it is simple and everyone I know is on it, so it has become my main way of staying in touch. I probably open it far more often than I should, to be honest." },
      },
      {
        id: "p1-news",
        part: 1,
        examiner: "Do you prefer to read news online or in print?",
        answers: { 6: "I prefer to read news online. It is faster and I can read it on my phone anywhere. I can also choose the stories I like. But sometimes online news is not true, so I have to be careful. I think newspapers are nice, but they are more expensive.", 7: "I prefer reading news online, to be honest. It is free, it is updated all the time, and I can check it on my phone on the bus. I like that I can choose which topics I want to follow. With print newspapers, I like the feel of them, but they are often out of date by the time you read them.", 8: "These days I mostly read news online, simply because it is instant and I can check it on my phone whenever I have a spare minute. I also like that I can follow specific topics and compare several sources. That said, I do worry about accuracy, because so much online news is clickbait. Occasionally I buy a proper newspaper at the weekend and sit down with a coffee, and I genuinely enjoy that slower, more focused experience." },
      },
      {
        id: "p2-device",
        part: 2,
        examiner: "Describe a piece of technology you use every day. You should say: what it is; when you got it; how you use it; and explain why it is important to you.",
        answers: { 6: "I want to talk about my smartphone. I got it two years ago, when my old phone was broken. My father bought it for me as a present. Every day I use it for many things. I check my messages and emails, listen to music and take photos. I also use it to pay for things in shops and to find the way when I go to a new place. I use it for work too. It is very important to me because I can do many things with one small device. I think I cannot live without it now. But sometimes I use it too much, so I try to control my time.", 7: "I would like to talk about my smartphone, because I honestly use it all the time. I got it about two years ago, when my old phone started to break down. I bought it during a sale, and I chose it because the camera was supposed to be really good. Every day I use it for pretty much everything. I message friends, check emails, listen to podcasts on the bus and take photos of things I see. I also use the map app when I go somewhere new, and I pay for coffee with it. It is important to me because it keeps me connected to my family and helps me organise my day. It is the first thing I look at in the morning and the last thing I check at night, which probably says a lot. I would be lost without it.", 8: "I would like to talk about my smartphone, which is probably the piece of technology I rely on most. I got it about two years ago, when my old phone was on its last legs. I treated myself to a slightly more expensive model because I wanted a decent camera for photos. On a typical day I use it for just about everything. I check messages and emails, listen to podcasts on my commute, take photos, navigate with maps and even pay for my morning coffee. It is important to me because it is basically my calendar, my camera and my connection to family all rolled into one. At the same time, I am aware that I check it too often, so I have set some limits. I remember when I first got it, I spent a whole evening setting it up and transferring all my photos. It was worth the effort, though, because everything works smoothly now and I rarely have any problems with it. My only complaint is the battery, which never seems to last a full day. Still, I would feel completely lost without it." },
      },
      {
        id: "p3-newsnet",
        part: 3,
        examiner: "How has the internet changed the way people get news?",
        answers: { 6: "The internet has changed news a lot. Before, people read newspapers or watched TV in the evening. Now they can read news on their phone at any time. They can see news from many countries. Also, people can share news with friends. But there is a problem, because some news online is not true. So we must check the news carefully.", 7: "It has changed it completely, I think. In the past, most people got the news from the newspaper or the evening TV news, so it came once a day. Now it is on your phone constantly, and you can choose exactly what you want to follow. It is much faster too, because people post things as they happen. But there is a downside, which is that fake news spreads very quickly, so you have to be careful about which sources you trust.", 8: "The internet has turned news from a daily routine into something constant. Before, people waited for the morning paper or the evening bulletin, but now updates come every minute on your phone. On the plus side, it is much faster and more democratic, because ordinary people can report what is happening in their area and you can follow topics that matter to you. The downside is that speed often comes at the expense of accuracy. Rumours and fake news spread alarmingly fast, and algorithms tend to feed you more of what you already agree with, so you end up in a bubble. I think that is why checking reliable sources is more important than ever." },
      },
      {
        id: "p3-socialmedia",
        part: 3,
        examiner: "Are people more or less social because of social media?",
        answers: { 6: "I think it is both. Social media helps people stay in touch with friends and family, especially when they live far away. It is easy to send messages and share photos. But some people spend too much time on their phone and do not talk to people in real life. So I think people are less social now in some ways, but also more connected in others.", 7: "That is a difficult question. On one hand, social media helps us stay connected with friends and family who live far away, and it is easy to find people with the same interests. On the other hand, people sometimes sit together in a cafe but everyone is looking at their phone. So I think we are more connected in a virtual way, but perhaps less social face to face.", 8: "I think it has done both, and it is hard to come down firmly on one side. In terms of connection, it is brilliant, because you can keep in touch with friends abroad, join communities and share things with people you would never meet otherwise. But there is a real downside too. People often meet up in person and spend half the time on their phones, and young people especially can end up comparing themselves to others rather than actually socialising. So I would say we are more connected, but not necessarily more social in the meaningful sense. It depends a lot on how you use it." },
      },
      {
        id: "p3-screenskids",
        part: 3,
        examiner: "What can parents do to help children use screens well?",
        answers: { 6: "I think parents can do a few things. First, they can make rules about screen time. For example, children cannot use phones at dinner or before bed. Second, parents should spend time with their children and do other activities together, like reading or playing outside. Also, parents must set a good example, because children copy what adults do.", 7: "Well, I think there are several things parents can do. First, they should set clear rules about how much screen time is allowed and when, for example no phones at dinner or an hour before bed. Second, they should offer other activities, like reading or playing sport, so children do not rely on screens. And probably most importantly, parents should set a good example themselves, because children copy what they see.", 8: "I think the key is balance and consistency rather than banning screens altogether. Parents should agree on clear boundaries, such as screen-free times at dinner and an hour before bed, and stick to them. It also helps to keep devices in shared spaces and to talk about what children are watching, which builds media literacy. Just as important, kids need attractive alternatives, like sport, hobbies or time outdoors, so screens are not the default. And finally, parents really have to model the behaviour they want, because there is no point telling your child to put the phone down while you are glued to yours." },
      },
    ],
  },
  "technology-communication": {
    title: "Communication and the internet",
    questions: [
      {
        id: "p1-textcall",
        part: 1,
        examiner: "Do you prefer texting or calling people?",
        answers: { 6: "I prefer texting. It is easy and I can answer when I have time. I can also think about what to say. But calling is sometimes better for important things, because it is faster. I call my parents because they are old and they like to hear my voice.", 7: "I usually prefer texting, actually. It is quick and you can reply whenever you have a moment, and I can take my time to think about what to say. But for something important or urgent, I would rather call, because a short call can solve something that would take ten messages. I also always call my grandparents, because they are not very comfortable with typing.", 8: "It depends on who I am talking to and how urgent it is. For everyday things I much prefer texting, because it is quick and I can reply when it suits me. It also stops me from rambling. But if something is urgent or emotional, a phone call is far better, because you can hear the tone and sort things out in minutes instead of exchanging twenty messages. With older relatives, I always call, since they are much more comfortable with that." },
      },
      {
        id: "p1-email",
        part: 1,
        examiner: "Do you use email often?",
        answers: { 6: "Yes, I use email often, but mostly for work or school. I send emails to my teacher and my manager. I also receive emails about bills and news. For my friends, I usually use messages, not email, because it is faster. I check my email every morning.", 7: "Yes, quite often, but mainly for work or study. I check my inbox every morning and send emails to colleagues, teachers or companies. For friends and family, I hardly ever use it, because messaging apps are much quicker. I find my inbox a bit stressful sometimes, so I try to deal with it once or twice a day rather than all the time.", 8: "I do, but almost entirely for work and official things. I check my inbox every morning and use it for anything that needs a paper trail, like invoices, applications or messages to my manager. For friends and family I rarely touch it, because messaging apps are quicker and less formal. To be honest, I find email quite stressful, so I try to deal with it in two blocks a day instead of constantly checking." },
      },
      {
        id: "p1-oldfriends",
        part: 1,
        examiner: "How do you keep in touch with old friends?",
        answers: { 6: "I keep in touch with old friends by phone. We send messages and sometimes we make video calls. We also have a group chat with my school friends. We often share photos and news there. We do not meet often because we are busy, but we try to meet once a year for a meal.", 7: "Mostly through messaging apps and social media. I have a group chat with my old school friends, and we send messages and photos there quite often. With some close friends who live far away, I usually arrange a video call every month or so. Of course, it is not the same as meeting in person, so we try to organise a meal or a trip together once a year.", 8: "Mainly through a group chat with my old school friends, which is surprisingly active after all these years. We send messages and photos, and it is nice to see what everyone is up to. For the friends who live abroad, I try to set up a video call every few weeks, because texting alone can feel a bit shallow. We also make a point of meeting up once a year for a proper dinner, and those evenings always feel like no time has passed." },
      },
      {
        id: "p2-techhelp",
        part: 2,
        examiner: "Describe a time when technology helped you a lot. You should say: what happened; which device or app you used; how it helped; and explain how you felt about it.",
        answers: { 6: "I remember one time last year. I went to a new city for a job interview, and I did not know the way. I was lost, and I was very nervous. Then I used the map app on my phone. It showed me the way and it told me which bus to take. I arrived on time for the interview. I felt very happy and lucky. The app helped me a lot that day. Without it, I think I would have been late. Now I always use my phone when I go to a new place. So I think technology is very useful in our life.", 7: "I remember a time last year when technology really saved me. I had a job interview in a city I had never visited before, and I got lost on the way. I was already nervous, and then I could not find the street. I used the map app on my phone, and it showed me exactly where I was and which bus to take. It even told me when to get off. I arrived with ten minutes to spare. I felt so relieved and grateful, because without it I would definitely have been late. After the interview, the same app helped me find a nice cafe to relax in and even translated the menu for me, which was a nice bonus. The interview went well too, so the app really played a part in a good day. It was a good reminder of how useful a phone can be.", 8: "I remember a time last year when my phone really came to the rescue. I had a job interview in a city I had never been to before, and because my train was delayed I was already running late and quite stressed. I had no idea where the office was, and my paper map was completely useless. So I pulled out my phone and used a maps app, which not only showed me the exact route but also told me which bus to catch and the exact stop to get off at. It even worked out an alternative route when a street was closed. I got there with five minutes to spare, and the interview went well. I felt incredibly relieved and grateful, because without that app I would almost certainly have missed the interview. Since then I always download the local map before I travel and keep the app updated, and I have recommended it to friends who were travelling to new places. I also had a similar experience when my car broke down, and a roadside app found me a mechanic within an hour. It sounds like a small thing, but it really made a difference that day, and I think we sometimes take how much technology helps us for granted." },
      },
      {
        id: "p3-onlinefriends",
        part: 3,
        examiner: "Is it easier to make friends online or in person?",
        answers: { 6: "I think it is easier to make friends online. On the internet, you can find people who have the same interests as you. You do not need to be shy, because you can write first. But online friends can be not honest, and sometimes they live far away. So I think online is easier, but making friends in person is more real.", 7: "In some ways it is easier online, I think, because you can find people who share your interests, and people are often more confident behind a screen. It is also good for people who are shy. But there is a downside, because you never know who is really behind the profile. In person, it is harder to start a conversation, but the friendships can be deeper. So I would say online is easier to start, and in person is better for real friendship.", 8: "I think it is easier online to start, but in person to make a real friend. Online, you can find people with the same hobbies, and shy people often find it easier to write than to talk face to face. On the other hand, you never quite know who is behind the screen, and without meeting up, the friendship can stay quite superficial. In person, breaking the ice is harder, but there is a lot to be said for seeing how someone reacts and behaves. So I would say the internet is a great way to meet people, but not a substitute for real life." },
      },
      {
        id: "p3-afterwork",
        part: 3,
        examiner: "Should companies allow workers to answer messages after work?",
        answers: { 6: "I think companies should not ask workers to answer messages after work. People need time to rest and to be with their family. If they always think about work, they will be tired and stressed. But sometimes, for urgent problems, it is okay. I think there should be a rule, so everyone knows when work stops.", 7: "I think there should be some limits. People need time to rest and be with their families, and if they are always checking messages, they will burn out. Also, in many jobs, people are not paid for that extra time. On the other hand, some flexibility is useful for urgent problems. So I think companies should have a clear policy, and only contact people after hours in real emergencies.", 8: "I think it should be the exception rather than the norm. Everyone needs to switch off, and if people are expected to answer emails at ten at night, the work never really ends, which is terrible for mental health. On top of that, in many jobs people are not paid for that extra time. That said, I understand that some roles need flexibility, especially when working with clients in different time zones. The key is a clear policy, so people know when it is acceptable to contact them and when it can wait until the next morning." },
      },
      {
        id: "p3-futuretalk",
        part: 3,
        examiner: "How will people communicate in ten years?",
        answers: { 6: "I think people will use their phones more and more. Video calls will be very normal, and maybe we will use virtual reality to talk to people. Machines and AI will help us write messages. But I also think some people will be tired of screens and will want to meet in person more. So communication will be faster, but maybe less personal.", 7: "It is hard to say exactly, but I think it will be even more digital. Video calls will be completely normal, and I expect virtual reality or holograms to become more common, especially for meetings. AI will probably write our messages for us and translate languages instantly. However, I think people will also realise how important real contact is, so there might be a balance. It will be faster and easier, but maybe not as personal.", 8: "I think it will be quicker, smarter and probably weirder than we can picture. Video calls are already standard, and I would expect virtual reality meetings and maybe even holograms to become much more common. AI assistants will probably handle a lot of our messages, scheduling and translations, so language barriers will matter much less. But I actually think there will be a backlash. People are already getting tired of smiling at screens, so I suspect face-to-face communication will become a luxury that people value more, not less. It is certainly going to be interesting to see." },
      },
    ],
  },
  "festivals-traditions-family": {
    title: "Festivals, traditions and family",
    questions: [
      {
        id: "p1-tradition",
        part: 1,
        examiner: "What is an important family tradition for you?",
        answers: { 6: "An important tradition in my family is a big meal on New Year. All my family go to my grandmother's house. We cook many dishes together and we eat all together. After the meal, the older people give money to the children. I like this tradition because I can see my cousins and my grandmother. Everyone is happy that day.", 7: "One important tradition for us is having a big family dinner on the first day of the New Year. We all go to my grandmother's house, cook together and eat a long meal. The older people give the children lucky money, and then we play games. I like it because it is the one day when everyone is together, and I can see cousins I rarely meet.", 8: "The one that matters most to me is a big family dinner on the first evening of the New Year. Everyone goes to my grandmother's house, and the whole day is spent cooking, with my aunts and uncles each making a dish. We then sit down for a long, noisy meal, and the older members give the children lucky money. Honestly, what I love is that nobody checks their phone, and my grandmother always tells the same stories about her youth. It is the one day when the whole family is genuinely together." },
      },
      {
        id: "p1-familymeal",
        part: 1,
        examiner: "Do you like big family meals?",
        answers: { 6: "Yes, I like big family meals. On Sundays, my family sometimes have lunch with my grandparents and my aunts. My mother cooks a lot of food, and we all eat together. It is very noisy and busy, but it is nice. I like it because we can talk and laugh, and the food is always very good.", 7: "Yes, I really do. On special days like Sunday or a holiday, we all gather at my grandparents' house, and my mother and aunts cook a lot of food. It is noisy and a bit chaotic, but I enjoy it. It is a good chance to catch up with everyone, and there is always far too much food, which is part of the fun.", 8: "I love them, actually. There is something special about a table full of people, with dishes being passed around and everyone talking over each other. My family does it on almost every special occasion, and my grandmother still insists on cooking most of it herself. It is noisy and chaotic, and someone always spills something, but that is exactly what makes it feel like home. For me, it is less about the food and more about the conversation and the laughter." },
      },
      {
        id: "p1-newyear",
        part: 1,
        examiner: "What do people in your country do on New Year?",
        answers: { 6: "In my country, New Year is a very big holiday. Before New Year, people clean their houses. Then families come together and eat a big meal. On New Year day, we visit our grandparents and relatives. The children get lucky money in red envelopes. We also watch fireworks and visit the pagoda. It is a very happy time.", 7: "New Year is the biggest celebration in my country. In the days before, people clean their homes and cook special food. On New Year's Eve families gather together for a big meal. The next day we visit relatives and give children lucky money, and many people go to the pagoda. In the evening there are fireworks and dragon dances in the streets. The whole country seems happy and relaxed for a week.", 8: "New Year is by far the biggest celebration where I live. People spend days before it cleaning the house, cooking traditional dishes and buying new clothes. Families then come together for a big meal on New Year's Eve, and the next day people visit relatives and give children lucky money in red envelopes. Many people also go to the pagoda to pray for the year ahead. There are fireworks, dragon dances and street festivals. It feels like the whole country slows down for a week, and even the streets seem friendlier." },
      },
      {
        id: "p2-festival",
        part: 2,
        examiner: "Describe a festival or celebration that you enjoyed. You should say: when and where it was; who you were with; what you did; and explain why you enjoyed it.",
        answers: { 6: "I want to talk about a festival I enjoyed. It was last year, in my home town. I went there with my best friends. It was a big festival in the summer. In the festival, there were many lights and music. We listened to music and ate street food. We also played some games and took many photos. There were also some shows on the stage, and we watched them until late at night. The weather was very nice. I enjoyed it because I was with my friends, and we were all very happy. It was a long day, but I was not tired at all. I want to go there again next year.", 7: "I would like to talk about a music festival I went to last summer, in a park near my home town. I went with a couple of close friends, and we decided to go at the last minute. There were hundreds of people, with lots of lights and several bands on the main stage. We listened to music, ate street food and played a few games in the stalls. We took a lot of photos too. The weather was perfect, warm with a cool breeze. My favourite part was when a local band played a song that everyone knew, and the whole crowd sang along. It gave me goosebumps, and my friends and I still talk about it. The only bad thing was the long walk back to the car at the end, but even that was funny by then. I enjoyed it so much because the atmosphere was amazing and everyone was friendly. It was the first festival I had been to, and I would definitely go again next year.", 8: "One celebration I really enjoyed was a local lantern festival about a year ago. It was held in the old quarter of my home town, and I went with a group of close friends. The streets were packed with people, and there were lanterns hanging everywhere, plus stalls selling street food and handmade souvenirs. We listened to music on a small stage, tried various snacks and watched a lantern parade down the main street. At one point we even made our own lantern at a little workshop, which was surprisingly good fun. The parade itself was quite a sight. Dozens of people carried handmade lanterns in a long line, and the whole street glowed in warm yellow and red. I had never seen anything like it before, and I remember thinking that I had been living in this town all my life without really noticing how lovely it could be. What made it so special was the atmosphere. Everyone was relaxed and friendly, and you had strangers stopping to take photos of each other. Plus, it was the first proper catch-up we had all had in months, so the timing was perfect. By the end we were all exhausted but happy. I still look at the photos and smile, and I would go back every year if I could." },
      },
      {
        id: "p3-oldtradition",
        part: 3,
        examiner: "Why do people keep old traditions alive?",
        answers: { 6: "I think people keep old traditions because they want to remember their past. Traditions show us who we are and where we come from. Also, they bring families together, like at New Year. Older people like to teach young people about their culture. So traditions are important for family and for our identity.", 7: "There are several reasons, I think. Traditions give people a sense of identity and a link to their history. They also bring families and communities together, especially at special times of the year. For older people, traditions are also a way to pass something down to their children. And sometimes people keep them simply because they make life feel a bit special and familiar.", 8: "I think traditions survive because they give people a sense of belonging. They connect us to our history and to the people who came before us, which matters even more in a world that changes so quickly. They also bring families and communities together, whether that is a New Year meal or a local festival. For older generations, passing traditions down is a way of keeping their story alive. And frankly, they make life feel special and familiar, which is something people always crave." },
      },
      {
        id: "p3-youngfestival",
        part: 3,
        examiner: "Do young people today care about traditional festivals?",
        answers: { 6: "I think many young people still care about traditional festivals. They like to go home and eat with their family. They also enjoy the holiday and the lucky money. But some young people prefer new things, like going to a concert or using their phone. So I think the family time is important for them, but maybe they do not know much about the old stories.", 7: "I would say yes, but it depends on the festival. Most young people still go home for New Year and enjoy the food and the time with family, and they like the holiday. However, they often know less about the traditional meaning or the old stories behind the festival. They also enjoy adding their own things, like taking photos or posting online. So I think they care, but perhaps more about the time with family than about the traditions themselves.", 8: "I think most of them do care, but their way of celebrating has changed. Young people still go home for New Year, enjoy the family meal and the time off, and love the atmosphere. What is different is that they often do not know the meanings behind the rituals, and they add their own twist, like filming everything for social media. So they value the time with family more than the old stories. In a way, that is fine, but I do worry that some of the meaning is fading. It would be nice if families made a bit more effort to explain why the traditions exist." },
      },
      {
        id: "p3-sharefestival",
        part: 3,
        examiner: "Is it good for countries to share their festivals with visitors?",
        answers: { 6: "I think it is good, because visitors can learn about the local culture. They can see the food, music and dances. Also, the local people can earn money from tourists during the festival. But it can be a problem if the festival becomes too commercial or too crowded. So I think sharing is good, but the country should keep the festival real.", 7: "I think it is mostly good. Visitors can learn about the local culture, and the locals can earn money from tourism, especially small businesses like food stalls. But there is a risk that the festival becomes too commercial and loses its real meaning. Also, tourists can make places very crowded and leave rubbish. So I think sharing is positive, as long as it is managed carefully and the local people still feel it is their festival.", 8: "On balance, I think it is a good thing, but it needs to be handled with care. Festivals are a fantastic way for visitors to understand a culture, and they can bring real income to local families and small businesses. The danger is when a festival becomes pure spectacle and gets staged for tourists, which can feel a bit hollow and even disrespectful. There is also the issue of overcrowding and rubbish. So I am in favour of sharing, as long as the community is involved in the decisions and the traditions come first, not the ticket sales." },
      },
    ],
  },
  "celebrations-art-culture": {
    title: "Art, museums and celebrations",
    questions: [
      {
        id: "p1-museums",
        part: 1,
        examiner: "Do you like visiting museums or art galleries?",
        answers: { 6: "Yes, I like visiting museums. I go there sometimes at the weekend with my friends. I like history museums because I can learn about old things. I also like art galleries, but I do not understand art very well. It is nice to walk around and look at the pictures. It is quiet and calm there.", 7: "Yes, I do, though I do not go as often as I would like. I prefer history or science museums, because I like learning about how people lived in the past. Art galleries are nice too, but I often feel I do not know enough about art to really appreciate it. Still, I enjoy the calm atmosphere and seeing something different from the usual screen.", 8: "I do, though I probably go less often than I would like. I am drawn to history and science museums more than art galleries, because I love seeing objects up close and understanding how people lived and thought. That said, a good art gallery can be really moving if the exhibition is well curated. I also appreciate that it is one of the few places where you can just slow down and look at something without a screen in front of you. I always leave feeling a bit calmer." },
      },
      {
        id: "p1-artclass",
        part: 1,
        examiner: "Did you enjoy art classes at school?",
        answers: { 6: "Yes, I enjoyed art classes at school. We drew pictures and we painted with water colours. It was fun and it was not like maths or English. I was not very good at drawing, but the teacher was kind. I liked to use many colours. It was a nice break in the day.", 7: "I did enjoy them, yes. I was never very talented at drawing, but I liked the freedom of it. We used to paint and make things with paper, and it was a nice break from the more serious subjects. I remember one teacher who was very encouraging. It gave me confidence, even though my pictures were not very good.", 8: "I did, actually, even though I was never much of an artist. What I liked was that there was no single correct answer, so it felt like a proper break from maths and English. We painted, made things with paper and learned about different artists, and I remember one teacher who was endlessly encouraging. My drawings were honestly pretty average, but she made us all feel like we had something worth showing. Looking back, I think those lessons taught me to be more patient and to enjoy the process rather than the result." },
      },
      {
        id: "p1-publicevents",
        part: 1,
        examiner: "What kind of public events happen in your city?",
        answers: { 6: "In my city, there are many public events. In summer, there is a music festival in the park. There are also food events, where people sell street food. On holidays, there are parades in the street and fireworks at night. Sometimes there are sports competitions too. I like the food events because I can try new food with my friends.", 7: "There are quite a lot of public events in my city. In summer there is a music festival in the park, and there are food markets almost every weekend. On national holidays there are parades and fireworks in the centre. Sometimes there are also sports events and outdoor cinema nights. I especially like the food markets, because the atmosphere is relaxed and you can try things from different countries.", 8: "My city actually has a pretty good calendar of public events. In the summer there is an open-air music festival in the main park, and there are food markets almost every weekend with stalls from different regions. On national holidays you get parades, fireworks and dragon dances in the old town. There are also outdoor film screenings and occasional street art festivals. I am particularly fond of the food markets, because they are relaxed, affordable and a great way to discover something new with friends. What I like most is how they bring people out of their flats and into shared spaces." },
      },
      {
        id: "p2-art",
        part: 2,
        examiner: "Describe a work of art or a show that impressed you. You should say: what it was; where you saw it; what it was about; and explain why it impressed you.",
        answers: { 6: "I want to talk about a picture I saw. It was in a museum in my city, last year. I went there with my friends on a Sunday. The picture was very big and it showed a river and some boats. There were some people in the picture, too. The colours were very bright and warm. The museum was quiet, and there were only a few people around it. I do not know much about art, but I stopped and looked at it for a long time. I was impressed because it looked very real, like a photo. I felt calm when I looked at it. I took a photo of it to remember it.", 7: "I would like to talk about a photograph I saw at an exhibition in my city about a year ago. I went there with a friend on a Sunday afternoon, mostly because it was raining and we wanted something indoors to do. It was a black and white photo of an old fishing village at sunrise. You could see a few boats, some nets and an old man repairing a net. There was nobody else in the picture, which made it feel very peaceful. It impressed me because the light was amazing and you could almost feel the quiet of the morning. I also found out it was taken by a local photographer, which made it more meaningful. I stood in front of it for quite a while. It reminded me of my grandfather's village. I am not normally someone who spends much time in galleries, but that one photo made the whole trip worthwhile. I even bought a small print of it to hang in my room.", 8: "The work that really struck me was a photography exhibition I saw at a small gallery in my city about a year ago. I went along with a friend on a wet Sunday afternoon, mainly to get out of the rain, so I had no real expectations. The centrepiece was a large black and white photograph of an old fishing village at dawn. There were just a few boats on the water, some nets drying on the shore and an old man mending a net, completely alone. It sounds simple, but the light was extraordinary, and the composition drew you right in. What impressed me most was the atmosphere it captured. You could almost feel the chill in the air and hear the silence. It also turned out to be by a local photographer who had spent years documenting the village, which gave it a depth I did not expect. I stood there for ages, and it reminded me of my grandfather's hometown. I actually bought a small print to keep. It is only a modest little gallery, and I had walked past it hundreds of times without going in, so it was a nice reminder that you do not have to travel far to find something memorable." },
      },
      {
        id: "p3-artmoney",
        part: 3,
        examiner: "Why should governments spend money on art and museums?",
        answers: { 6: "I think governments should spend money on art and museums because they are important for culture. Museums teach people about history and art, and children can learn there, too. They also bring tourists, and tourists spend money in the city. Also, art makes a city more beautiful and interesting. So I think it is good to spend some money on art, but maybe not too much.", 7: "I think there are a few good reasons. First, museums and art galleries preserve culture and history, and they give people, especially children, a chance to learn outside school. They also attract tourists, which helps the local economy. And art makes cities more interesting and can bring communities together. Of course, governments have to be careful with money, but culture is not a luxury. It is part of what makes a city worth living in.", 8: "I think it is money well spent, as long as it is sensible. Museums and galleries preserve a country's culture and history, and they give everyone, including children from poorer families, access to art and ideas they would not meet otherwise. They also pull in tourists and support local jobs, so there is a clear economic return. Beyond that, art makes a city feel alive and gives communities a shared identity. Of course, budgets are tight, but culture is not a luxury. Cutting it is a false economy, because the benefits are long-term and hard to replace." },
      },
      {
        id: "p3-streetart",
        part: 3,
        examiner: "Is street art as important as art in museums?",
        answers: { 6: "I think street art is also important. It makes the city more colourful and interesting. People can see it every day for free, and it is open for everyone. Museum art is nice too, but not everyone goes to museums. Street art can tell people about problems in the city. So I think it is as important, but in a different way.", 7: "I think it is important, but in a different way. Museum art is protected and studied, and it teaches us about history and technique. Street art is free and open to everyone, and it can make a grey street feel alive. It also often has a message about society. Some people think it is just graffiti, but I think good street art is real art. So I would say they are equally valuable, just for different reasons.", 8: "I would say yes, though they serve different purposes. Museum art is curated and preserved, and it gives us a sense of history and craftsmanship. Street art is raw, immediate and free, and it meets people who would never set foot in a gallery. It can also transform a dull neighbourhood and spark conversations about politics or culture. Of course, not every piece of graffiti is art, and cities need to manage it sensibly. But at its best, street art is just as powerful as anything in a museum, sometimes more so because it belongs to everyone." },
      },
      {
        id: "p3-festivalgroups",
        part: 3,
        examiner: "How can festivals bring different groups of people together?",
        answers: { 6: "I think festivals can bring people together because everyone is in the same place and happy. At a festival, people of different ages and jobs stand near each other and watch the same show. They eat the same food and talk. Also, people often help each other during the festival. So people can make new friends and understand other people better. I think festivals are good for the community.", 7: "I think festivals work because they bring people into the same space with a shared purpose. At a festival, people of different ages, jobs and backgrounds are all watching the same performance or eating the same food, so it is easy to start a conversation. There are often group activities too, like dancing or cooking competitions, which make people work together. And because everyone is in a good mood, it is easier to get to know people from other groups. So festivals can really build a sense of community.", 8: "Festivals level the playing field, in a way. Everyone is in the same crowded square, eating the same food and watching the same performance, so the usual barriers of age, income or job simply matter less. They also give people a shared activity to do together, whether it is dancing, cooking a traditional dish or helping to organise the event, which is the quickest way to break the ice. On top of that, the mood is usually relaxed and happy, so people are more open than they would be on a normal day. I have made a few unlikely friends that way, and I think that is how communities are built." },
      },
    ],
  },
  "food-cooking-eating": {
    title: "Food, cooking and eating out",
    questions: [
      {
        id: "food-cooking-eating-q1",
        part: 1,
        examiner: "Do you enjoy cooking at home?",
        answers: { 6: "Yes, I enjoy cooking at home. I cook every day, because it is cheaper than eating out. I can cook some simple dishes, like rice, eggs and vegetables. I am not a very good cook, but I like to try new recipes sometimes. My family says my food is nice, so I am happy.", 7: "I do, actually. I cook most evenings because it is cheaper and healthier than eating out. I am not a chef, but I can make a few decent dishes, like pasta or stir-fried vegetables. I like trying new recipes from videos online, and it is quite relaxing after a long day. It is also nice when friends tell me the food is good.", 8: "I do, though I would not call myself a great cook. I cook most evenings, mainly because it is cheaper and I know exactly what goes into the food. I am comfortable with simple things like pasta, stir-fries and soups, and I enjoy experimenting with a new recipe when I have the time. It is a nice way to wind down after work, with some music on. I am always a bit nervous when I cook for other people, but so far nobody has complained." },
      },
      {
        id: "food-cooking-eating-q2",
        part: 1,
        examiner: "What is a meal you eat very often?",
        answers: { 6: "I often eat rice with vegetables and chicken. It is a very common meal in my country. My mother cooks it, or sometimes I cook it myself. It is easy to make and it is not expensive. I eat it maybe three times a week. I like it because it is simple and it is good for my health.", 7: "A meal I eat very often is rice with stir-fried vegetables and either chicken or tofu. It is a typical everyday meal here, and I have it maybe three or four times a week. It is quick to make, affordable and reasonably healthy. I do not get bored of it, because I can change the vegetables or the sauce, so it always tastes a little different.", 8: "Probably rice with whatever vegetables are in the fridge and some grilled chicken or tofu. It is the kind of meal I make without thinking at the end of a working day. It is quick, cheap and actually quite balanced, and I like that I can vary it endlessly with different sauces and vegetables. I eat it three or four times a week, and I still have not got bored of it." },
      },
      {
        id: "food-cooking-eating-q3",
        part: 1,
        examiner: "How often do you eat at restaurants or cafés?",
        answers: { 6: "I eat at restaurants or cafes about once a week. Usually I go at the weekend with my friends or my family. We go to a small restaurant near my house, or sometimes a cafe for breakfast. Eating out is nice, but it is a bit expensive, so I do not do it often. I like it because I can try new food.", 7: "Probably once or twice a week. I usually go at the weekend with friends for a proper meal, and maybe once during the week for a quick coffee or lunch. I enjoy it because it is a chance to try dishes I do not cook at home and to catch up with people. But I try not to eat out too often, because it gets expensive and it is not always very healthy.", 8: "Usually once or twice a week, mostly at the weekend. My friends and I like to try a new cafe or restaurant every now and then, and there is a great little place near my flat for weekend brunch. It is always a treat, partly because I do not have to cook and partly because it is a good excuse to catch up. I do hold back a bit, though, because eating out regularly is expensive and the portions are not always healthy." },
      },
      {
        id: "food-cooking-eating-q4",
        part: 2,
        examiner: "Describe a dish you learned to cook. You should say: what the dish is; who taught you or where you learned it; how you cook it; and explain how it turned out.",
        answers: { 6: "I want to talk about a dish I learned to cook. It is fried rice. My mother taught me the recipe. It is simple food. First, I cook some rice and wait for it to cool. Then I cut some vegetables and I fry them with eggs and a little meat. Finally, I add the rice and some sauce, and I mix everything together. It takes about fifteen minutes. The first time I made it, I put too much salt, but I learned from that. It is also cheap, so it is a good dish for students. Now it is good, and my family likes it. I often cook it when I have little time.", 7: "I would like to talk about a dish I learned to cook, which is a Thai green curry. I learned it from a video online, and later my friend who is from Thailand showed me a few tricks. It is actually not as hard as it looks. You start by frying onions and garlic, then you add the curry paste and coconut milk. Then you put in chicken and vegetables and let it cook for about twenty minutes. Finally, you add some herbs and serve it with rice. I think it is a great dish to learn, because you can change the vegetables depending on what you have. I usually add aubergine and some mushrooms, which makes it more filling. The first time I made it, I got the amount of paste wrong, and it was really spicy. But I have made it a few times since then, and now it turns out well. My friends often ask me to cook it for them.", 8: "The dish I am thinking of is a proper Thai green curry, which I learned to make a couple of years ago. A friend who is Thai taught me the basics, and I later picked up a few more tricks from videos. It is surprisingly straightforward once you have the ingredients. You fry onions and garlic, add the green curry paste and coconut milk, then put in chicken and vegetables and let it simmer for about twenty minutes before finishing with herbs and serving it with rice. The first attempt was a disaster, because I was a bit heavy-handed with the paste and it was blow-your-head-off spicy. I had to serve it with a lot of yoghurt to calm it down. Since then I have refined it, and now I would genuinely be happy to serve it to guests. I also like that it is very forgiving, so you can adjust it easily depending on what vegetables you have or how spicy you want it, which makes it a great dish for a relaxed dinner at home. It has become one of my go-to dishes, and friends often ask me to make it." },
      },
      {
        id: "food-cooking-eating-q5",
        part: 3,
        examiner: "Is home-cooked food always healthier than food from restaurants?",
        answers: { 6: "No, I do not think so. Home-cooked food can be healthy, because we can choose fresh food and less oil. But it can be not healthy too, if we use a lot of oil or salt, or if we fry everything. And some restaurants cook healthy food, like salads and grilled fish. So I think home food is usually healthier, but not always. It depends on how you cook it.", 7: "Not always, no. Home cooking can be healthier because you control the ingredients and you can use less oil and salt. But it can be just as unhealthy if you fry everything or use a lot of sugar. And some restaurants are actually very good, with fresh ingredients and healthy options like salads or grilled fish. So I think it depends much more on how the food is cooked than on where it is cooked.", 8: "No, I would not say always. Home-cooked food has a big advantage in that you control what goes into it, so you can use less oil, salt and sugar and choose better ingredients. But you can also cook something deep-fried and covered in sauce at home, which is not healthy at all. And plenty of restaurants serve genuinely fresh, balanced meals. So I think the method matters more than the location. The real difference is usually that restaurants tend to hide more salt and fat, so home cooking is a safer bet, but it is not automatically better." },
      },
      {
        id: "food-cooking-eating-q6",
        part: 3,
        examiner: "What can people do to waste less food at home?",
        answers: { 6: "People can do some simple things to waste less food. First, they should plan their meals before they go to the shops. Then they should buy only what they need. Second, they can keep the old food in the fridge and eat it the next day. Also, they can freeze the food that they cannot eat. And they should use the parts of vegetables that are still good. It is good for the environment and for the money.", 7: "I think there are several simple habits. First, plan your meals for the week and make a shopping list, so you do not buy things you will not use. Second, store food properly and keep an eye on the fridge, so you eat older things first. Leftovers can be kept for the next day or frozen. In restaurants, people can also ask for smaller portions. And it helps to be more creative with vegetables that are a bit older, by making a soup or a stir-fry. It saves money too.", 8: "Quite a lot, actually, and most of it is just planning. If you plan your meals for the week and write a shopping list, you are far less likely to buy things that end up rotting at the back of the fridge. Storing food properly helps too, and keeping an eye on what needs eating first. Leftovers can be frozen or turned into something else the next day, and slightly tired vegetables are perfect for soup or stir-fry. Portion control is another big one, because people often cook far more than they need. It saves money as well as reducing waste, so there is really no downside." },
      },
      {
        id: "food-cooking-eating-q7",
        part: 3,
        examiner: "How have eating habits in your country changed in recent years?",
        answers: { 6: "Eating habits in my country have changed a lot. In the past, people usually cooked at home and ate with their family. Now many people are busy, so they eat out more, or they order food online. Young people also eat more fast food and drink more sweet drinks. Some people eat less healthy food because they have no time. But I think some people are also more interested in healthy food now. So it is changing both ways.", 7: "They have changed quite a lot, I think. In the past, most families cooked fresh food at home and ate together at the table. Now people are busier, so they eat out more or order food delivery, and young people especially eat more fast food and drink more sugary drinks. That said, I have also noticed a growing interest in healthy eating, with more salad bars and vegetarian options appearing. So it is a bit of both, more convenience but also more awareness.", 8: "They have shifted quite dramatically. A generation ago, most people cooked at home and sat down together for a proper meal, but now everyone is busy, so eating out and ordering takeaway have become normal, especially in the cities. You also see a lot more fast food and sugary drinks among young people. That said, there is a counter trend. I have noticed more salad bars, vegetarian options and people actually reading the labels in shops. So I would say convenience has won in terms of day-to-day habits, but there is a growing awareness of health, which is encouraging." },
      },
    ],
  },
  "clothes-style-shopping": {
    title: "Clothes, style and shopping",
    questions: [
      {
        id: "clothes-style-shopping-q1",
        part: 1,
        examiner: "What kind of clothes do you like to wear every day?",
        answers: { 6: "Every day I like to wear comfortable clothes. I usually wear jeans and a T-shirt, and sometimes a jacket. In summer I wear shorts and sandals because it is very hot here. I do not like clothes that are too tight. My favourite colours are black, white and blue, so most of my clothes are these colours. Simple clothes are good for me.", 7: "For everyday wear I like to be comfortable, so I mostly wear jeans or chinos with a simple shirt or a T-shirt. In summer I usually go for shorts and sandals because it gets very hot here. I do not like anything too tight or too formal. My wardrobe is mostly black, white and dark blue, which makes it easy to put an outfit together. Simple and smart casual is my style.", 8: "Honestly, comfort comes first for me. On a normal day you will find me in jeans or chinos, a plain T-shirt or a casual shirt, and a pair of trainers, with a jacket layered on if it is cooler. In summer I switch to shorts and sandals because it gets properly hot here. I steer clear of anything too tight or too flashy. My wardrobe is mostly navy, black and white, which means almost everything matches, and I like that I can get dressed without much thought." },
      },
      {
        id: "clothes-style-shopping-q2",
        part: 1,
        examiner: "Are there colours you avoid when you buy clothes?",
        answers: { 6: "Yes, I avoid some colours. I do not like very bright colours, like pink or yellow. I feel strange when I wear them. I usually buy black, white, grey and blue, because they are easy to match with other clothes. Also, bright colours get dirty easily. So I think it is safer to choose simple colours.", 7: "Yes, definitely. I tend to avoid very bright colours like neon green or bright pink, because I do not think they suit my skin tone, and I would feel quite self-conscious wearing them. I usually go for black, grey, navy and white, since they are easy to match. I also avoid very pale colours for things like coats or shoes, because they show dirt very quickly.", 8: "Yes, quite a few, actually. I avoid anything really loud, like neon green or bright orange, because they do not suit my skin tone and I would feel a bit silly in them. I stick to navy, black, grey and white, which also makes it easy to mix and match. I am also cautious about very pale colours for pieces like coats or shoes, simply because they show dirt so quickly and I would end up worrying about them all day." },
      },
      {
        id: "clothes-style-shopping-q3",
        part: 1,
        examiner: "Do you prefer to buy clothes in shops or online?",
        answers: { 6: "I prefer to buy clothes in shops. I can try the clothes on before I buy them, and I can see the colours and the size. Online shopping is easy, but sometimes the size is wrong and I have to send the clothes back. That is annoying. But in shops the clothes can be more expensive. So I usually go to shops, and sometimes I buy online if it is cheaper.", 7: "It depends, really. I like buying in shops because I can try things on and see how they actually fit and feel. With online shopping, you can find better prices, but the sizes are often a gamble, and returning things is a hassle. So for trousers or shoes, where the fit matters, I always go to the shop. For basic things like T-shirts or socks, I am happy to buy online.", 8: "I would say I prefer shops, mostly for peace of mind. With trousers or jackets, I really want to try them on and see how the fabric feels, and I have had one too many online orders that looked nothing like the photos. That said, online shopping is unbeatable for bargains and for basics like T-shirts or socks. So I tend to use a mixture. I browse online for ideas, but I usually buy anything important in person, even if it costs a little more." },
      },
      {
        id: "clothes-style-shopping-q4",
        part: 2,
        examiner: "Describe an item of clothing that you like a lot. You should say: what it is; when you got it; when you wear it; and explain why you like it.",
        answers: { 6: "I want to talk about a jacket that I like a lot. It is a black denim jacket. I got it two years ago, when I went shopping with my sister. It was not very expensive, but it is very good. I wear it in spring and autumn, because it is good for cool weather. I also wear it when I go out with my friends. I like it because it is comfortable and simple. It goes with everything, such as jeans and a T-shirt. It also has many pockets, so I can put my phone in it. My friend also has a jacket like this, and we look funny when we wear them together. I think I will wear it for many years.", 7: "I would like to talk about a black denim jacket that I really like. I bought it about two years ago, when I was shopping with my sister. It was on sale, so it was not very expensive. I wear it a lot in spring and autumn, and sometimes in the evening in summer. It is great because it is casual but also smart enough for a cafe or a movie. It goes with almost everything, and it has plenty of pockets, which is very practical. I like it because it is comfortable and it has not gone out of fashion. My sister liked it so much that she wanted to borrow it, which is always a good sign. I have even worn it to a job interview on a casual Friday, and nobody complained. It is also starting to feel like my own jacket after all the times I have worn it. I think I will keep it for many years.", 8: "The item I have in mind is a black denim jacket that has become my go-to piece. I got it about two years ago on a shopping trip with my sister, and it was actually on sale, so it did not break the bank. I wear it constantly in spring and autumn, and on cooler evenings in summer. It is that rare piece that you can throw on over a T-shirt and look sorted, whether you are going to a cafe or heading to work. I love it because it is comfortable, it goes with pretty much everything and it has aged really well. The fit is just right, and it has enough pockets to carry the essentials without a bag. I have worn it so much that it feels like part of my identity now. I have even taken it on two or three trips, and it has been useful and still looks pretty presentable. I probably need to wash it a bit more often than I do, but it has held up impressively well. My sister keeps threatening to borrow it permanently." },
      },
      {
        id: "clothes-style-shopping-q5",
        part: 3,
        examiner: "Why do people buy new clothes so often today?",
        answers: { 6: "I think people buy new clothes often because the fashion changes very fast. Shops have new styles every month, and young people want to look modern. Also, clothes are cheap now, and people can buy them online very easily. Social media is also important, because people see new clothes every day on their phones. Sometimes people buy clothes for fun, not because they need them. So I think it is about fashion, price and advertising.", 7: "There are several reasons, I suppose. Fast fashion has made clothes very cheap, so it is easy to buy something new just because you feel like it. Social media also plays a big part, because people see influencers wearing new outfits all the time and want to copy them. Fashion changes quickly, and some people feel embarrassed to wear the same thing too often. Online shopping makes it even easier, because you can order something with one click. So it is a mix of price, advertising and pressure to look current.", 8: "I think it is a combination of cheap production and constant exposure. Fast fashion makes clothes so affordable that buying a new top feels like buying a coffee, and social media bombards people with new styles every day. Influencers wear something new in every post, which creates a sense of pressure to keep up. Fashion seasons have also become much shorter, so whatever you bought a few months ago already feels outdated. And online shopping makes it dangerously easy, because it is just a few taps. So people buy often not because they need to, but because it is cheap, tempting and socially reinforced." },
      },
      {
        id: "clothes-style-shopping-q6",
        part: 3,
        examiner: "Should schools or companies have uniforms?",
        answers: { 6: "I think it is a good idea for schools, but not for companies. In schools, uniforms help students feel the same, so poor students are not different from rich students. Uniforms are also easy in the morning, because you do not need to think about clothes. But for companies, I think people should wear what they like, because they are adults. So I support uniforms in schools but not at work.", 7: "I think it depends on the place. For schools, I think uniforms can be good, because they reduce pressure about expensive clothes and make everyone feel equal. They also save time in the morning. But for companies, I am less sure. Some jobs need a uniform for safety or for customers, like a hospital or a bank. But office workers probably do not need one. So I would say uniforms make sense for schools and some jobs, but not for every company.", 8: "I think schools and companies are quite different cases. At school, uniforms have real benefits, because they take away a lot of the pressure and embarrassment around clothes and make students feel part of the same community. They also save arguments at home in the morning. Some people say they limit self-expression, which is fair, but I think that is a reasonable trade-off for a sense of equality. For companies, it is much less clear-cut. Uniforms make sense in safety-critical or customer-facing jobs, like healthcare or a bank, but forcing office staff into a uniform feels unnecessary and a bit old-fashioned. I would much rather see clear dress codes than actual uniforms at work." },
      },
      {
        id: "clothes-style-shopping-q7",
        part: 3,
        examiner: "Do people spend too much money on clothes?",
        answers: { 6: "I think some people do spend too much money on clothes. Clothes are not cheap, and some people buy new things every month. They often wear them only a few times. Also, some people buy expensive brands just for the name. But clothes are important, so I do not think it is wrong to spend money on them. I think people should just be careful and buy what they really need.", 7: "I think some people definitely do. Many people buy clothes they barely wear, especially if they follow fast fashion, and that is a waste of money. Some also pay too much just for a brand name. On the other hand, clothes are something people use every day, so it is not wrong to spend a reasonable amount on something good that lasts. So I think it is about balance. People should spend on quality but not waste money on things they do not need.", 8: "I think plenty of people do, yes. A lot of clothes are bought on impulse and then barely worn, which is a waste of money and, frankly, bad for the environment. Some people also pay over the odds just for a logo when a similar quality item is half the price. That said, I do not think spending on clothes is inherently frivolous. Good clothes last longer, make you feel more confident and are part of how you present yourself. The key is being selective and buying things you will actually wear. So I would say it is less about how much you spend and more about how wisely you spend it." },
      },
    ],
  },
  "home-rooms-decoration": {
    title: "Homes, rooms and decoration",
    questions: [
      {
        id: "home-rooms-decoration-q1",
        part: 1,
        examiner: "What do you like most about the home you live in?",
        answers: { 6: "I like my home because it is small but comfortable. It is near the centre of the city, so I can walk to many places. There is a small park near my house. I also like my room, because it is quiet and I can study there. The neighbours are nice, too. So I am happy with my home.", 7: "What I like most is the location. It is close to the centre, so I can walk to shops and cafes without taking a bus. The flat itself is not very big, but it is bright and comfortable. My room is quiet, which is great for studying. And the neighbours are friendly, so the building feels safe. It is not perfect, but it suits me well.", 8: "Honestly, it is the location that wins it for me. I can walk to work, the nearest cafe and a little park in under ten minutes, so I rarely need a car. The flat itself is not huge, but it is bright, comfortable and has a certain charm, especially in the morning when the sun comes through the living room. My room is quiet, which makes a real difference when I am studying or reading. The neighbours are friendly too, so the building feels like a little community. It is far from perfect, but it fits my life right now." },
      },
      {
        id: "home-rooms-decoration-q2",
        part: 1,
        examiner: "Which room in your home do you use most?",
        answers: { 6: "I use my bedroom the most. I sleep there, and I also study and watch videos there. I have a desk and a chair near the window, so I can work there in the day. I also talk to my friends on the phone there. It is my favourite room because it is quiet and it is my own space.", 7: "Probably my bedroom, to be honest. Apart from sleeping, I study there, watch videos and sometimes work at my desk. It has a big window, so there is plenty of light during the day. I also keep my books and my guitar there. It is not a big room, but it is my own space and I feel relaxed there.", 8: "My bedroom, without a doubt. I sleep there, work there at the desk by the window, and spend a lot of evenings reading or watching something on my laptop. It is not especially large, but it gets great light during the day and I have managed to make it quite cosy with a few cushions and a warm lamp. Having my own space where I can shut the door and switch off is really important to me, so it is easily the most used room in the flat." },
      },
      {
        id: "home-rooms-decoration-q3",
        part: 1,
        examiner: "Do you enjoy decorating your home?",
        answers: { 6: "Yes, I enjoy decorating my home a little. I like to buy small things like cushions, plants and pictures. I do not have much money, so I do not buy expensive things. I also like to change the furniture sometimes, for example I move my desk next to the window. It is fun, and it makes my home feel new. But I do not like painting walls.", 7: "I do enjoy it a bit, yes, although I am not very good at it. I like finding small things like cushions, plants and prints for the walls, and rearranging the furniture when I have time. I do not spend a lot, so most of my decorations are quite simple. It is satisfying when a room looks nicer after a small change. I would love to paint a wall one day, but I have never tried.", 8: "I do, though I am no interior designer. I get a lot of pleasure out of small touches, like a couple of plants, a warm lamp and prints I have picked up on my travels. I also love rearranging furniture, because moving a desk or a sofa can make a room feel completely different without spending a penny. I tend to keep things fairly simple and avoid clutter. I would love to be bolder one day and paint an accent wall or something, but for now I am happy with small changes that make the flat feel like mine." },
      },
      {
        id: "home-rooms-decoration-q4",
        part: 2,
        examiner: "Describe a room you like to spend time in. You should say: where the room is; what is in it; what you do there; and explain why you like it.",
        answers: { 6: "I want to talk about my bedroom. It is in my apartment, on the second floor. It is not very big, but it is comfortable. In the room there is a bed, a desk and a chair. There is also a small shelf with my books, and a lamp next to the bed. I have a picture on the wall too. There is a window near my desk, so I can see the trees outside when I study. In this room I sleep, study and listen to music. Sometimes I watch videos on my phone. I like this room because it is quiet and it is my private place. I can relax there after a long day. It is not beautiful, but it feels like my home.", 7: "I would like to talk about my bedroom, which is my favourite room in the flat. It is on the second floor and it is not very big, but it is well organised. There is a bed, a desk by the window, a chair and a bookshelf with my books and some photos. I also have a small lamp that makes the room feel warm in the evening. I use the room for sleeping, studying and listening to music. Sometimes I read there for an hour before bed. I like it because it is quiet and it is my own space, so I can switch off after a busy day. The desk by the window is the best spot for studying, because I can see the trees outside. I also keep a couple of plants on the windowsill, which makes the room feel fresher and more alive. I have even repainted one wall a soft grey, and it made the whole room look much nicer for very little money. It is simple, but it genuinely feels like home, and it is the one room where I can completely relax.", 8: "The room I probably enjoy most is my bedroom, which is on the second floor of our flat. It is not particularly large, but I have set it up so it works for everything. There is a comfortable bed, a desk by the window, a bookshelf stuffed with books and a couple of plants on the windowsill. I also have a warm lamp and a few photos on the wall, which give it a cosy feel. I sleep there, study at the desk, listen to music and read for an hour or so before bed. The thing I like most is that it is quiet and completely mine. I can shut the door, put my phone aside and switch off. The desk by the window is especially nice, because I can look at the trees outside when I am thinking. I once repainted one wall a soft grey, and it looked much nicer for very little money. I have tried to keep it tidy, because when the room is cluttered I simply cannot concentrate. I also keep a small speaker there, so I can put on some background music while I work. It is simple, but it feels like a proper sanctuary, and it is the one place where I can truly relax." },
      },
      {
        id: "home-rooms-decoration-q5",
        part: 3,
        examiner: "Why do many people in cities live in small apartments?",
        answers: { 6: "I think many people in cities live in small apartments because the land is very expensive. Apartments near the centre cost a lot, so people can only buy or rent a small one. Also, many young people live alone, so they do not need a big place. And in the city there are many things to do outside, so they do not spend much time at home. So small apartments are common because of price and lifestyle.", 7: "There are a few reasons. The main one is simply the price. Land and housing in city centres are extremely expensive, so people can only afford a small place. Another reason is that many young people live alone or as a couple, so they do not need much space. Also, city life happens outside the home, with cafes, parks and offices nearby, so people are happy with a smaller flat. And some people actually prefer it, because it is easier to clean and less expensive to run.", 8: "It mostly comes down to cost and lifestyle. Space in city centres is at a premium, so a small flat is often the only thing people can afford, especially young professionals and students. There are demographic reasons too, because more people live alone or as couples, so they simply do not need a big family home. And city life pulls people out of doors, with cafes, gyms and parks nearby, which makes a smaller place feel less limiting. Some people also genuinely prefer it, because a compact flat is easier to maintain and cheaper to heat. So it is a mix of economic necessity and changing preferences." },
      },
      {
        id: "home-rooms-decoration-q6",
        part: 3,
        examiner: "Is it better to live in an old home or a new one?",
        answers: { 6: "I think it is better to live in a new home. New homes are clean and modern, and often they are comfortable. The pipes and the windows are new, so there are fewer problems. But new homes can be expensive. Old homes are cheaper and they have a nice history, but sometimes the water or the lights break. So I prefer a new home, because it is easier to live in. But it depends on the person.", 7: "It depends on what you value. A new home is usually more comfortable, with modern heating, good insulation and fewer problems with pipes or electricity. But new homes can be expensive and sometimes feel a bit plain. Old homes are often cheaper and have more character, with high ceilings or wooden floors, but they need more repairs and money for renovation. Personally, I would prefer a new home for everyday comfort, but I can see why many people love old houses.", 8: "I think it really depends on what you value. A new home has obvious practical advantages, like modern insulation, reliable heating and fewer nasty surprises with pipes or wiring. It is also usually more energy-efficient, which matters more these days. On the other hand, older homes often have real character, with high ceilings, wooden floors and a sense of history that new builds simply cannot match. They are frequently cheaper to buy too, though you may end up spending the difference on repairs. For me, a well-maintained older home in a good location would win, but if I wanted an easy life, a new build would be the safer bet." },
      },
      {
        id: "home-rooms-decoration-q7",
        part: 3,
        examiner: "How has working from home changed what people want in a home?",
        answers: { 6: "Working from home has changed many things. In the past, people only needed a bed and a kitchen. Now they need a quiet place to work. Many people want a small room or a corner for a desk and a chair. They also need good internet and good light. Also, some people want a garden or a balcony, because they stay at home all day. So homes need more space for work now.", 7: "It has changed quite a lot, I think. Before, people just needed a place to sleep and eat, but now they need a proper workspace. A quiet corner or a spare room for a desk has become much more important. Good internet and good lighting are essential too. Some people also want a balcony or a garden, because they spend so much time at home. So the home has become more than a place to sleep, it is also an office now. That has pushed up demand for bigger flats.", 8: "It has changed expectations quite significantly. In the past, a home was mainly somewhere to sleep and eat, so a small flat was fine. Now people need a proper workspace, ideally a quiet room where they can close the door on a video call. Good internet and decent lighting have become non-negotiable, and people are much more conscious of noise and layout. There is also a demand for outside space, even just a balcony, because being stuck indoors all day makes you crave fresh air. So the home has had to become multi-purpose, and that has pushed people towards slightly bigger places, even if they cost more." },
      },
    ],
  },
  "housework-sharing-chores": {
    title: "Housework and sharing chores",
    questions: [
      {
        id: "housework-sharing-chores-q1",
        part: 1,
        examiner: "How often do you clean your home?",
        answers: { 6: "I clean my home every weekend. On Saturday morning, I sweep the floor and clean the bathroom. Sometimes I clean the kitchen on Wednesday too, because I cook a lot.", 7: "To be honest, I try to clean a little bit every day, but I do a proper clean at the weekend. That's when I vacuum the whole flat, change the beds and clean the bathroom. If I'm busy, I might leave some jobs until the middle of the week.", 8: "I'm one of those people who likes to keep on top of it, so I tidy a bit each evening and then give the place a proper going over at the weekend. Saturday morning is usually when I vacuum, mop the floors and scrub the bathroom. It never takes that long if you stay on top of it during the week." },
      },
      {
        id: "housework-sharing-chores-q2",
        part: 1,
        examiner: "Who usually cooks in your home?",
        answers: { 6: "My mother usually cooks in my home. She makes dinner every evening, and she cooks very well. Sometimes I help her, but I cannot cook many dishes.", 7: "My mum does most of the cooking, to be honest. She's a really good cook, and she makes dinner for the whole family most evenings. I help her maybe twice a week, and I'm slowly learning a few of her recipes.", 8: "It's mostly my mum, and she's genuinely brilliant at it. She can throw together a proper meal from whatever is in the fridge. I chip in a couple of times a week, usually at the weekend when I've got a bit more time, and she's been teaching me her recipes." },
      },
      {
        id: "housework-sharing-chores-q3",
        part: 1,
        examiner: "Are you a tidy person?",
        answers: { 6: "Yes, I think I am quite tidy. I always put my things in the right place, and I make my bed every morning. But sometimes my desk is a little messy when I am busy.", 7: "I'd say I'm reasonably tidy, though not obsessive about it. I like my desk and my bedroom to be organised, and I put things away after I use them. That said, when I'm really busy, the mess does build up for a few days.", 8: "I'd like to think so, yes. I'm not obsessive, but I do like things to have their place. I make the bed first thing and clear up as I go, so the flat rarely gets out of hand. The one exception is my desk during a busy week." },
      },
      {
        id: "housework-sharing-chores-q4",
        part: 2,
        examiner: "Describe a housework chore that you do often. You should say: what the chore is; when you do it; how long it takes; and explain how you feel about it.",
        answers: { 6: "One chore I do often is the laundry. I usually do it on Sunday morning, because I have more free time at the weekend. First I collect all my dirty clothes and put them in the washing machine. Then I hang them outside to dry. It takes me about one hour, including putting the clothes away. I do not really like this chore, because it is boring and my arms get tired. But I am happy when my clothes are clean and smell nice. My mother sometimes helps me, so it is faster, and I have clean clothes for the new week.", 7: "A chore I do every week is the laundry. I normally do it on Sunday mornings, when I have a bit more time, and occasionally I put a quick wash on in the middle of the week. The whole thing takes me about an hour or so, including folding everything and putting it away. I start by sorting the clothes by colour, then I put them in the machine and hang them up once the wash finishes. To be honest, I don't particularly enjoy it, especially the folding part, which I find quite tedious. Still, I like the feeling when it's all done, because fresh clean clothes make me feel organised for the week ahead. And it saves me from rushing around on weekday mornings.", 8: "One chore I end up doing every week is the laundry. I usually tackle it on Sunday morning, which is when I've got a bit more headspace, though if the basket is overflowing I'll throw a quick wash on midweek. All in all it takes me about an hour, including the folding and putting everything away. I'm fairly methodical about it. I separate the whites and darks, set the machine off, and hang things out while it runs. I've also learned not to overfill the machine, because the clothes come out damp and need a second spin. I can't say I'm fond of it, and the folding feels like a real chore, no pun intended. That said, there's something quite satisfying about opening a drawer of fresh, neatly folded clothes. It sets me up nicely for the week, and it means I'm not scrambling for a clean shirt on Monday morning." },
      },
      {
        id: "housework-sharing-chores-q5",
        part: 3,
        examiner: "Is it fair for everyone in a family to share the housework?",
        answers: { 6: "Yes, I think it is fair. Everyone lives in the house, so everyone makes a mess and should help. If one person does all the work, they will be very tired and maybe angry. So I think every family member should share the housework.", 7: "Yes, I'd say it's only fair. After all, everybody who lives in the home creates the mess, so it makes sense for everyone to help with the cleaning and cooking. When one person ends up doing everything, it can cause resentment. Of course, children may not manage the heavy jobs, but they can certainly help with simple tasks.", 8: "Absolutely, I think it's only fair. Everybody who lives under the same roof creates the mess, so it makes sense for everyone to play a part. If one person ends up carrying the load, it can breed resentment, and it often does. With children, obviously you have to match tasks to their age, but they can still clear the table or put their toys away. It also teaches them a bit of responsibility." },
      },
      {
        id: "housework-sharing-chores-q6",
        part: 3,
        examiner: "How have machines changed housework?",
        answers: { 6: "Machines have changed housework a lot. For example, washing machines wash clothes for us, and they are much faster than washing by hand. Also, robots can clean the floor. So housework is easier and faster now than in the past.", 7: "Machines have made a huge difference, I think. Things like washing machines, dishwashers and vacuum cleaners do the heavy work in a fraction of the time, so people have more free time than they did in the past. Of course, you still have to load them and tidy around, but it's nowhere near as tiring as doing everything by hand.", 8: "I'd say they've transformed it beyond recognition. Jobs that used to take a whole day, like doing the washing by hand or beating carpets, now take a fraction of the time. Dishwashers and robot vacuums mean the house almost runs itself. That's freed up a lot of time, especially for women, who used to carry most of the load. Arguably it's made housework less visible, even though it still has to be done." },
      },
      {
        id: "housework-sharing-chores-q7",
        part: 3,
        examiner: "Should children do chores at home?",
        answers: { 6: "Yes, I think children should do some chores. They can make their bed or put their toys away. It is good because they learn to be responsible, and they also help their parents. So I think it is a good idea.", 7: "Yes, I definitely think they should. Simple chores like tidying their room or setting the table teach children to be responsible and to help others. It's also good preparation for living on their own later. It shouldn't be too much, of course, but a few small tasks each week are really valuable.", 8: "I'm a firm believer that they should. Nothing too heavy, obviously, but simple things like tidying their room, setting the table or helping with the dishes teach responsibility and a sense of being part of a household. It's also great preparation for when they leave home. If chores are introduced early and kept small, children usually accept them without much fuss." },
      },
    ],
  },
  "rest-weekends-breaks": {
    title: "Rest, weekends and breaks",
    questions: [
      {
        id: "rest-weekends-breaks-q1",
        part: 1,
        examiner: "What do you usually do at the weekend?",
        answers: { 6: "At the weekend, I usually stay at home in the morning. I clean my room and watch some TV. In the afternoon, I go out with my friends, or I go to the market with my family. On Sunday, I visit my grandparents.", 7: "It depends, but I usually try to take it easy. On Saturday morning I might do a bit of cleaning and then meet a friend for coffee. Sunday is more family-oriented, so I often have lunch with my parents or just relax at home and watch a film.", 8: "I tend to keep my weekends fairly relaxed. Saturday morning is usually for a slow breakfast and a bit of tidying, then I'll catch up with friends, maybe over coffee or a long walk. Sunday is more of a family day, so I'll often have lunch at my parents' place and then just take it easy before the week starts." },
      },
      {
        id: "rest-weekends-breaks-q2",
        part: 1,
        examiner: "Do you take short naps during the day?",
        answers: { 6: "Yes, sometimes I take a short nap in the afternoon. I usually sleep for about twenty minutes after lunch. It makes me feel better, and I have more energy for the rest of the day.", 7: "Occasionally, yes. If I'm really tired, I'll lie down for twenty minutes or so after lunch. It makes a big difference to my energy in the afternoon. I try not to sleep too long, though, because then I can't sleep at night.", 8: "Now and then, yes. If I've had a bad night or a heavy lunch, I'll lie down for twenty minutes and it perks me up no end. I've learned to keep it short, though, because anything longer leaves me groggy and ruins my sleep at night." },
      },
      {
        id: "rest-weekends-breaks-q3",
        part: 1,
        examiner: "How do you feel when you have a day off?",
        answers: { 6: "When I have a day off, I feel very happy and relaxed. I do not need to wake up early, so I sleep more. I usually spend the day with my family or do things I like at home.", 7: "I feel relieved, to be honest. It's nice not to set an alarm and to have the whole day to myself. I usually catch up on things I've been putting off, like reading or cleaning, and by the evening I feel much more refreshed.", 8: "I feel a real sense of relief, to be honest. There's no alarm, no rush, and the day is mine to shape. I usually spend the morning catching up on things I enjoy, like a long breakfast or a bit of reading, and by the evening I feel properly recharged." },
      },
      {
        id: "rest-weekends-breaks-q4",
        part: 2,
        examiner: "Describe a break or holiday when you felt well rested. You should say: when it was; where you were; what you did; and explain why it helped you rest.",
        answers: { 6: "Last summer, I had a restful holiday with my family. We went to a quiet beach about four hours from my city. We stayed there for five days. In the morning, we swam in the sea and walked on the beach. In the afternoon, I read a book and slept. I did not use my phone very much. I felt well rested because the place was quiet and there was no work. I did not need to wake up early, and I slept a lot. The fresh air also helped me relax. After the holiday, I felt very good and ready to work again.", 7: "I'd like to talk about a short break I had last summer. I went to a small seaside town with my family for about five days. We stayed in a little guest house that was only a few minutes from the beach. Most mornings we would swim and then walk along the coast, and in the afternoon I'd read on the balcony or have a nap. I deliberately left my laptop at home and barely checked my phone. The weather was warm but not too hot, so we spent almost all our time outside. What really helped me rest was the quiet. There was no traffic, no deadlines and nothing I had to do. By the end of the trip, I was sleeping much better and my mind felt clear for the first time in months.", 8: "A break that really stands out is a week I spent in a quiet coastal village last summer. I went with my parents and stayed in a tiny guest house a stone's throw from the beach. We had no real plan, which was the whole point. Mornings were for swimming and a slow breakfast, afternoons meant reading on the balcony or dozing off, and evenings were long dinners by the water. I left my laptop at home and kept my phone on silent for most of the trip. What made it so restful was the absence of noise and pressure. No traffic, no notifications, nothing to tick off. Within a few days I was sleeping deeply and thinking clearly again. I came back feeling properly reset, and I slept well for a whole week afterwards." },
      },
      {
        id: "rest-weekends-breaks-q5",
        part: 3,
        examiner: "Why do many people find it hard to rest?",
        answers: { 6: "I think many people find it hard to rest because they are very busy. They have a lot of work and many things to do at home. Also, some people feel bad when they are not working. So they cannot relax even when they are free.", 7: "There are a few reasons, I think. A lot of people have very demanding jobs and long to-do lists, so even when they are free, they feel guilty about not being productive. On top of that, phones and social media keep our minds busy all the time, which makes it hard to switch off properly.", 8: "I think it comes down to a mix of things. For one, many people are under so much pressure at work that they feel guilty whenever they stop. There's also this idea that being busy equals being valuable, so resting can feel like wasting time. And then there's technology, which keeps us mentally switched on around the clock. It takes real effort to disconnect these days." },
      },
      {
        id: "rest-weekends-breaks-q6",
        part: 3,
        examiner: "Are longer weekends better for workers?",
        answers: { 6: "I think longer weekends are good for workers. If people have more free time, they can rest and spend time with their family. Then they feel happier and work better on Monday. But some people may say that companies will lose money, so it is a difficult question.", 7: "On the whole, I think they are, yes. An extra day gives people time to rest properly, see family and catch up on life admin, which makes them happier and more productive during the working week. Some employers worry about lost output, but studies suggest that well-rested staff actually work more efficiently.", 8: "I'd lean towards yes, as long as it's done sensibly. An extra day gives people room to actually rest, see family and deal with life admin, so they come back sharper rather than running on empty. Some employers worry about lost output, but the evidence so far suggests that rested staff are more productive, not less. Of course, it depends on the industry. You can't run a hospital on a four-day week." },
      },
      {
        id: "rest-weekends-breaks-q7",
        part: 3,
        examiner: "Do phones stop people from resting well?",
        answers: { 6: "Yes, I think phones can stop people from resting well. Many people look at their phone before bed, and the light from the screen makes it hard to sleep. Also, they read messages and watch videos for a long time, so they go to bed very late.", 7: "Yes, to some extent. A lot of people scroll through their phones right up until bedtime, and the screens keep the brain alert, so it takes longer to fall asleep. Even during the day, a quick message can pull you back into work mode. That said, phones are not the only reason, but they certainly don't help.", 8: "They certainly can, yes. A lot of us take our phones to bed and end up scrolling for an hour when we meant to read a few pages, and the screen light and constant notifications keep the brain alert. Even on a day off, one work message can pull you straight back into stress mode. The phone isn't the only culprit, of course, but it's a big one. Simply leaving it in another room an hour before bed makes a noticeable difference." },
      },
    ],
  },
  "jobs-career-plans": {
    title: "Choosing a job and career plans",
    questions: [
      {
        id: "jobs-career-plans-q1",
        part: 1,
        examiner: "What kind of job would you like to do?",
        answers: { 6: "I would like to be a teacher. I like children, and I think it is a useful job. I also want to help students learn new things. So I think teaching is a good job for me.", 7: "Ideally, I'd like to work in something related to education, maybe as a teacher or a trainer. I enjoy explaining things and seeing people improve, and I think it's a job with real purpose. It also gives me the chance to keep learning.", 8: "Ideally, something in education or training. I get a real kick out of explaining things and watching people suddenly understand something, and there's a sense of purpose to it that I value. It also keeps me on my toes, because you have to keep learning to teach well." },
      },
      {
        id: "jobs-career-plans-q2",
        part: 1,
        examiner: "Do you prefer to start work early or late?",
        answers: { 6: "I prefer to start work early. In the morning, I feel fresh and I can work faster. If I start early, I can finish early and have more time in the evening. So early is better for me.", 7: "I'm definitely more of an early bird. Starting early means I get the difficult tasks done while my mind is still fresh, and I can finish in the afternoon with the evening free. Working late just leaves me feeling sluggish the next day.", 8: "Definitely early. My brain works best in the morning, so I'd rather get the tricky tasks out of the way while I'm fresh and finish early with the evening free. If I work late, I end up feeling sluggish and it throws off the next day." },
      },
      {
        id: "jobs-career-plans-q3",
        part: 1,
        examiner: "Do you prefer a small team or a large company?",
        answers: { 6: "I prefer to work in a small team. In a small team, everyone knows each other, and we can talk easily. Also, I can learn many things because I do different jobs. A big company is good too, but I think it is more stressful.", 7: "I'd choose a small team, I think. In a small team, everyone knows each other, so it's easier to speak up and get things done quickly. You also get to try a bit of everything, which is great for learning. A big company might offer better pay, but it can feel impersonal.", 8: "I'd go for a small team, any day. You get to know everyone, you can speak up without it being a big deal, and decisions happen quickly. You also end up wearing several hats, which is brilliant for learning. Big companies come with perks, of course, but it's easy to feel like a small cog in a big machine." },
      },
      {
        id: "jobs-career-plans-q4",
        part: 2,
        examiner: "Describe a job you would like to try in the future. You should say: what the job is; what skills it needs; why it interests you; and explain how you would prepare for it.",
        answers: { 6: "I would like to try a job as a travel writer. I want to write about places and help people plan their trips. This job needs good writing skills and good English. Also, you need to be patient and talk to many people. I am interested in it because I love travelling and I like to write. To prepare for this job, I would take a writing course and travel more. I would also make a blog to practise. So I am trying to read many travel books now. I think it would be difficult, but it is my dream job.", 7: "A job I'd really like to try is travel writing. The idea is to visit places and write articles or guides that help people plan their trips. It needs strong writing skills, curiosity and, ideally, a second language. You also have to be comfortable talking to strangers. It interests me because I love travelling and I like telling stories about what I see. To prepare, I would take a short writing course, start a blog and travel as much as I can. The downside is that it's quite competitive, and the pay isn't always great, but I think the variety would make up for it. You never know who you might meet or where the next article will take you.", 8: "One job I'd love to try at some point is travel writing. The idea is to visit a place and write pieces that actually help people plan a trip, whether that's a city guide or a long feature about a region. It takes strong writing, a lot of curiosity, and the confidence to talk to strangers, plus a decent second language helps. What appeals to me is the variety. One week you might be on a night train, the next you're learning to cook with a local family. To prepare, I'd take a proper writing course, start a blog to build a portfolio, and travel whenever I can. It's competitive and the pay isn't brilliant, but the experiences would be worth it. You're constantly learning and every trip gives you something to write about." },
      },
      {
        id: "jobs-career-plans-q5",
        part: 3,
        examiner: "Why do people change jobs more often than in the past?",
        answers: { 6: "I think people change jobs more often now because they want better pay. If they find a job with more money, they leave. Also, there are many more jobs than in the past, and people can find them on the internet easily. So it is easier to change.", 7: "There are a few reasons. The job market is much more open now, and people can find new opportunities online very quickly. Also, many workers, especially younger ones, want better pay, more flexibility or simply something more interesting. Loyalty to one company for life isn't valued the way it used to be.", 8: "There are several reasons for it. The job market is far more open than it used to be, and opportunities can be found online within minutes. Younger workers in particular value flexibility, growth and a sense of purpose, and they're less willing to stay somewhere that offers none of those. On top of that, companies themselves are less loyal than they used to be, so people have fewer reasons to hang around." },
      },
      {
        id: "jobs-career-plans-q6",
        part: 3,
        examiner: "Is a high salary more important than an interesting job?",
        answers: { 6: "I think an interesting job is more important for me. If you do not like your job, you feel tired and bored every day, even if you have a lot of money. Of course, money is important too, but I prefer to enjoy my work. So interesting is better.", 7: "It's a tricky question, but I'd say the interesting job wins, as long as the salary is reasonable. You spend so many hours a week working that it has to be something you don't dread. That said, I understand why some people choose the money, especially if they have a family to support or debts to pay.", 8: "It's a trade-off, isn't it? Ideally you want both, but if I had to choose, I'd take the interesting job, provided the pay is reasonable. You spend such a huge chunk of your life at work that doing something you dread just to fund a few extra nice things doesn't make sense to me. That said, I completely understand people who prioritise money, particularly if they've got a family to support or a mortgage to pay. It's easy to be romantic about it when you're not the one worrying about bills." },
      },
      {
        id: "jobs-career-plans-q7",
        part: 3,
        examiner: "What makes a job interview successful?",
        answers: { 6: "I think a job interview is successful when you are honest and polite. You should also know something about the company and listen to the questions carefully. If you are prepared and you smile, the interviewer will like you. And you should not be too nervous.", 7: "I think it goes well when the candidate is well prepared and honest. It helps to know a bit about the company and to have a couple of clear examples of what you've done before. Communication matters too, so listening carefully and answering clearly is important. Being friendly and a little confident can make a big difference.", 8: "Several things, I'd say. Preparation is huge, knowing what the company actually does and having a couple of concrete examples of what you've achieved. Honesty goes a long way too. You don't need to pretend to be perfect. It also helps to listen properly and answer the question that was asked rather than the one you prepared. A bit of warmth and confidence makes you far more memorable than rehearsing a script." },
      },
    ],
  },
  "teamwork-leaders-work": {
    title: "Teamwork and leaders at work",
    questions: [
      {
        id: "teamwork-leaders-work-q1",
        part: 1,
        examiner: "Do you like working in a team?",
        answers: { 6: "Yes, I like working in a team. When we work in a team, we can share ideas, and the work is faster. Also, my teammates can help me when I have a problem. But sometimes it is difficult when people disagree.", 7: "Yes, on the whole I do. I think a good team makes difficult tasks much easier, because everyone brings different ideas and you can split the work. The only downside is that meetings can take longer and disagreements sometimes slow things down.", 8: "Yes, generally I enjoy it. A good team makes hard tasks feel much more manageable, because everyone brings a different angle and you can divide the work sensibly. The catch is that it only works if people pull their weight. If one person coasts, it can frustrate everyone else." },
      },
      {
        id: "teamwork-leaders-work-q2",
        part: 1,
        examiner: "What makes a good leader?",
        answers: { 6: "A good leader should listen to people. Also, they should be fair and kind, and they should explain things clearly. I think a good leader must help the team and not only give orders. Then everyone can work together well.", 7: "I think a good leader listens to their team first. They need to be clear about what they want, fair when problems come up, and calm when things go wrong. It also helps if they lead by example instead of just giving orders.", 8: "For me, a good leader listens more than they talk. They're clear about what needs doing, they're fair when things go wrong, and they stay calm under pressure. Crucially, they lead by example. There's nothing worse than a boss who expects everyone to stay late while leaving at five. A bit of honesty and warmth goes a long way too." },
      },
      {
        id: "teamwork-leaders-work-q3",
        part: 1,
        examiner: "Are meetings useful at work or school?",
        answers: { 6: "Yes, I think meetings are useful. In a meeting, we can talk about a problem together and find a good plan. Also, everyone knows what they need to do after the meeting. But sometimes meetings are too long and boring.", 7: "They can be, yes, if they have a clear purpose. A good meeting lets people share information, make decisions and agree on who does what. The problem is that many meetings drag on without an agenda. A short, focused one is far better than a long, vague one.", 8: "They can be, when they have a point. A good meeting gets everyone on the same page, settles decisions quickly and makes clear who's doing what. The trouble is that plenty of them drag on with no agenda and could have been an email. I'd say a tight twenty-minute catch-up beats an hour-long ramble any day." },
      },
      {
        id: "teamwork-leaders-work-q4",
        part: 2,
        examiner: "Describe a time you worked in a team to finish a task. You should say: what the task was; who was in the team; what your role was; and explain how the task went.",
        answers: { 6: "Last year, I worked in a team to prepare a school event. We were five students, and we needed to organise a music night. My job was to make posters and tell people about the event. We met every week to plan, and we shared the work. On the day, everything went well and many people came. I felt very happy because our team worked well together. Sometimes we had small problems, but we talked and solved them. I learned that a team can do more than one person.", 7: "I'd like to talk about a group project at university last year. It was a final task for one of my courses, and we had to present a small research project. There were four of us, and we split the work so that everyone had a clear part. My role was mostly research and putting the slides together. We weren't sure if we would finish on time, and one teammate missed a deadline, so we had to rearrange things. In the end, we pulled it off and the presentation went really well. I learned quite a lot about planning and staying calm when things slip. And I realised that talking openly about problems early makes a big difference.", 8: "One team task that sticks in my mind is a group project at university. There were four of us and we had to run a small research study and present the findings. We agreed early on who would do what. My job was to design the survey and pull the slides together. It wasn't all plain sailing. One person went quiet for a week and missed a deadline, which put us behind, so we had to step in and redistribute the work. We still got it done on time, and the presentation went down really well. What I took from it is that talking about problems early is far better than hoping they'll sort themselves out. People usually respond well if you're honest." },
      },
      {
        id: "teamwork-leaders-work-q5",
        part: 3,
        examiner: "Do people do their best work alone or in teams?",
        answers: { 6: "I think it depends on the work. For some work, like writing or studying, people do better alone because they can think quietly. But for big projects or new ideas, teams are better because people can share ideas and help each other. So I think both are important in different situations.", 7: "It really depends on the task, I think. For work that needs deep concentration, like writing or coding, people often do better alone. But for bigger projects that need different skills, a team is far more effective. So I don't think one is always better than the other.", 8: "I think it depends entirely on the task. If it's something that needs real focus, like writing a report or solving a tricky problem, I'd back the individual. Interruptions can kill concentration. But for anything that needs different skills or a bit of creativity, a team will beat one person hands down. The trick is knowing which is which and not forcing everyone into endless group work." },
      },
      {
        id: "teamwork-leaders-work-q6",
        part: 3,
        examiner: "Should leaders listen to every idea from their team?",
        answers: { 6: "I think leaders should listen to their team, but they cannot use every idea. Some ideas are good, and some are not. So the leader should listen carefully and then choose the best idea. If they say no, they should explain why. This is fair for everyone.", 7: "They should certainly listen to every idea, yes, but they don't have to act on all of them. Listening shows that people are respected, and sometimes a quiet team member has the best suggestion. That said, a leader has to make a decision at some point, so it's important to explain why an idea isn't taken forward.", 8: "They should listen to all of them, definitely, but they can't possibly act on every single one. Listening properly makes people feel valued, and you'd be surprised how often the quietest person in the room has the sharpest idea. The key is to hear everyone out and then be transparent about why a particular suggestion isn't taken. If people feel ignored, they stop contributing altogether." },
      },
      {
        id: "teamwork-leaders-work-q7",
        part: 3,
        examiner: "How has the internet changed teamwork?",
        answers: { 6: "The internet has changed teamwork a lot. Now people can work together even when they are in different places. They can send messages and use video calls. Also, they can share files easily. So teamwork is faster, but sometimes communication is not very clear.", 7: "It has made teamwork much more flexible, I think. People can collaborate from different cities or even countries through video calls and shared documents, so you don't have to be in the same room. On the other hand, it can be harder to read people's mood online, and messages can be misunderstood.", 8: "It's changed it enormously. Teams can now be scattered across the globe and still work together smoothly through video calls and shared documents. That's a huge win for flexibility. The downside is that you lose the small talk and body language, and it's easy for messages to be misread. You also have to be disciplined about switching off, because work can follow you home." },
      },
    ],
  },
  "small-business-ideas": {
    title: "Small businesses and new ideas",
    questions: [
      {
        id: "small-business-ideas-q1",
        part: 1,
        examiner: "Do you often shop at small local shops?",
        answers: { 6: "Yes, I often shop at small local shops. There is a small shop near my home, and I buy fruit and vegetables there. The owner is very friendly, and the food is fresh. Also, the prices are not too high, so I like it.", 7: "Yes, quite often. There's a little family shop at the end of my street, and I buy fresh bread and vegetables there a couple of times a week. It's a bit pricier than the supermarket, but the quality is better and the owner knows me by name, which is nice.", 8: "I do, yes. There's a family-run shop at the end of my street and I pop in a few times a week for bread and vegetables. It's slightly pricier than the supermarket, but the produce is fresher and the owner knows my name. There's something nice about that." },
      },
      {
        id: "small-business-ideas-q2",
        part: 1,
        examiner: "Would you like to start your own business?",
        answers: { 6: "Yes, maybe I would like to start my own business. I want to open a small coffee shop. I think it is a good idea because I like coffee and I like to talk to people. But it needs a lot of money, so I am not sure yet.", 7: "I'd like to, yes, though maybe not straight away. I think a small coffee shop or a bakery could be interesting. It's a lot of work and you need savings, so I'd want more experience first. Still, the idea of being my own boss really appeals to me.", 8: "I'd love to, eventually, though I wouldn't rush into it. I've always fancied running a small coffee shop or a bakery. It's far more work than people realise, and you need decent savings to get started, so I'd want a few years of experience first. Still, the idea of being my own boss really appeals to me." },
      },
      {
        id: "small-business-ideas-q3",
        part: 1,
        examiner: "Where do people in your country get new ideas for business?",
        answers: { 6: "I think people in my country get ideas for business from the internet. They watch videos and read about new businesses. Also, many people get ideas from their family or friends. And some people see a problem in their town and start a business to solve it.", 7: "In my country, a lot of people get ideas from the internet and social media, where they see what is popular abroad. Others follow in the footsteps of family members who already run a business. And quite a few spot a gap in the local market, like a service their neighbourhood is missing.", 8: "In my country, a lot of ideas come from social media and videos of what's trending abroad. People see something that works somewhere else and adapt it locally. Others follow in their parents' footsteps, especially in family-run trades. And then there are those who simply spot a gap in their own neighbourhood and decide to fill it." },
      },
      {
        id: "small-business-ideas-q4",
        part: 2,
        examiner: "Describe a small business in your area that you like. You should say: what it sells; where it is; who runs it; and explain why you like it.",
        answers: { 6: "I want to talk about a small cafe near my school. Its name is Sunny Cafe, and it is on a quiet street. It sells coffee, tea and cakes. The owner is a young woman, and she works there with her sister. I like this cafe because the drinks are good and not expensive. Also, the place is small and quiet, so I can study there. The owner is very friendly, and she remembers my favourite drink. The cakes are homemade too, and they smell great. So I go there almost every week, and I think it is the best cafe in my area.", 7: "I'd like to talk about a little cafe called Sunny Cafe, which is just round the corner from my college. It sells coffee, homemade cakes and simple lunches. It's run by a young couple who opened it two years ago. I like it because the coffee is genuinely good and the prices are reasonable for students. The atmosphere is cosy too, with wooden tables and plants everywhere, so I can sit there and study for an hour without feeling rushed. The owners are really friendly and they remember their regular customers. They also change their cake menu every week, which gives me a good reason to come back. It's the kind of place that makes the neighbourhood feel like a community, and I probably go there once or twice a week.", 8: "A small business I'm really fond of is a little cafe called Sunny Cafe, just a few minutes from where I live. It's run by a young couple, and they sell proper coffee, homemade cakes and a few simple lunch dishes. It's not the cheapest place in town, but the quality is a cut above the chains. The space is tiny and cosy, with wooden tables and plants on every shelf, so you can settle in with a book and nobody hurries you out. What I like most is that they remember your order and ask how your week's been. They change the cake menu weekly too, which is a clever touch, and there's always something new to try. It genuinely makes the neighbourhood feel like a community, and I'm happy to pay a little extra for that." },
      },
      {
        id: "small-business-ideas-q5",
        part: 3,
        examiner: "Why do some people prefer small shops to big companies?",
        answers: { 6: "I think some people prefer small shops because the staff are friendly. In a small shop, the owner knows you, so you can ask for help and get good advice. Also, the things are often fresher or special. A big company is cheaper, but it can feel cold and crowded.", 7: "There are several reasons. Small shops often offer better service, because the owner knows the customers and can give personal advice. People also like supporting local businesses and keeping money in their community. And sometimes you find things there that big companies don't sell, like handmade or local products.", 8: "I think it comes down to service and a sense of connection. In a small shop, the owner actually knows you and can give you proper advice, whereas in a big chain you're just a transaction. Many people also want to support their local economy and keep money in the community. And you often come across things the big shops simply don't stock. That personal touch is hard to beat." },
      },
      {
        id: "small-business-ideas-q6",
        part: 3,
        examiner: "Is it easier for young people to start a business today than in the past?",
        answers: { 6: "Yes, I think it is easier for young people today. Because of the internet, they can sell things online and tell people about their business on social media. Also, they can learn many things from videos. But they still need money, and the prices are very high now.", 7: "Yes, in many ways it is. Social media and online shops make it much cheaper to reach customers, and you can learn almost anything for free on the internet. Young people are also comfortable with technology. On the other hand, rent and living costs are high, so getting started still takes money.", 8: "In many ways, yes. You can set up an online shop in an afternoon and reach customers through social media without paying rent on a shopfront. Young people tend to be comfortable with technology too. But it's not all rosy. Rent and living costs are through the roof, and competition is fierce because anyone can do the same thing. Getting noticed is often the hardest part." },
      },
      {
        id: "small-business-ideas-q7",
        part: 3,
        examiner: "What can people learn when a business fails?",
        answers: { 6: "When a business fails, people can learn many things. They can learn what mistakes they made, like selling things that people do not want. Also, they learn to plan better with money. It is painful, but they can try again with more experience.", 7: "Quite a lot, I think. They learn what went wrong, whether it was the product, the pricing or the timing, and they often become better at managing money. They also find out who will support them when things go wrong. It's painful, of course, but it can be a very useful lesson.", 8: "A surprising amount. They learn what went wrong, whether it was the product, the pricing or simply bad timing, and that's knowledge you can't get from a book. They usually get much sharper about money too. Perhaps most importantly, they find out who'll stick by them when things go wrong. It's brutal, no question, but a lot of successful people will tell you their first failure was the best lesson they ever had." },
      },
    ],
  },
  "office-rules-culture": {
    title: "Office rules and work culture",
    questions: [
      {
        id: "office-rules-culture-q1",
        part: 1,
        examiner: "What rules are important in a workplace?",
        answers: { 6: "I think some rules are important in a workplace. For example, people should come to work on time and be polite. Also, they should not be too loud, because other people are working. And they should keep their desk clean. These rules help everyone work well.", 7: "I think the basic ones matter most, like being on time, respecting people's space and keeping things safe. Clear rules about breaks and holidays are helpful too, so nobody is confused. Beyond that, I think a workplace needs trust more than lots of rules.", 8: "I'd say the sensible ones matter most. Being on time, respecting people's space and following basic safety rules are non-negotiable. Clear policies on holidays and breaks are helpful too, so there's no confusion. Beyond that, I think trust does more for a workplace than a rule book. Too many rules can just make people feel like children." },
      },
      {
        id: "office-rules-culture-q2",
        part: 1,
        examiner: "How many breaks do people need in a work day?",
        answers: { 6: "I think people need two or three short breaks in a work day. For example, they can have a break in the morning, then a longer break for lunch. They also need a short break in the afternoon. If people rest a little, they work better.", 7: "I think most people need at least a couple of proper breaks, plus a lunch break. Sitting at a desk for hours without stopping is tiring, and a ten-minute break to stretch or get a drink helps you focus again. How many exactly depends on the job, though.", 8: "It depends on the job, really, but I'd say a proper lunch break plus a couple of short ones is the minimum. Sitting at a desk for hours on end just makes you less effective, and a ten-minute walk or a cup of tea can reset your focus. If anything, the mistake most workplaces make is treating breaks as wasted time." },
      },
      {
        id: "office-rules-culture-q3",
        part: 1,
        examiner: "Do you work better in a quiet place?",
        answers: { 6: "Yes, I work better in a quiet place. When it is quiet, I can think clearly and I do not make mistakes. If there is a lot of noise, I cannot focus and I need more time. So I like to study or work in a quiet room.", 7: "Very much so. If there's noise or people talking, I find it hard to concentrate, especially on tasks that need a lot of thought. A quiet corner or a pair of headphones makes a huge difference to how much I get done. I can cope with some background chatter, but not when I have to write.", 8: "Definitely. If there's chatter or noise around me, I find it almost impossible to concentrate on anything demanding. A quiet corner and a pair of headphones make an enormous difference to how much I actually get done. I can just about handle a little background music, but if I'm writing, I need silence." },
      },
      {
        id: "office-rules-culture-q4",
        part: 2,
        examiner: "Describe a place where you would like to work. You should say: where it would be; what the office would look like; what the people would be like; and explain why it would suit you.",
        answers: { 6: "I would like to work in a small office near my home. It would be on the second floor of a quiet building. The office would be bright, with big windows and some green plants. There would be a desk for me and a small table for meeting. The people there would be friendly and kind. I would like this place because it is quiet and not far from my house. Also, the people would help me learn new things, and I could go home for lunch. So I think I would be happy there.", 7: "I'd like to talk about my ideal workplace. I imagine a small office on the top floor of a building with big windows, somewhere central but not too noisy. Inside, there would be a few desks, some plants and a nice coffee corner. I'd prefer a relaxed atmosphere where people dress casually and can chat while they work. My colleagues would be friendly and willing to share ideas, and my manager would trust us to get on with the job. It would suit me because I work best in a calm, bright space, and I'd feel motivated by being around people who enjoy what they do. And it would be great to have a park nearby for lunch breaks.", 8: "My ideal workplace would be a small, bright office on the top floor of a building with plenty of windows. Not too central, but easy to get to, maybe within walking distance of a park. Inside, I'd picture a handful of desks, a lot of plants and a decent coffee machine, with no cubicles in sight. The people would be relaxed and generous with their ideas, and the manager would trust us to get the job done without breathing down our necks. Casual clothes and flexible hours would be welcome too. It would suit me because I do my best work in a calm, bright space where I feel trusted rather than watched, and a walk in the park at lunch would keep me fresh." },
      },
      {
        id: "office-rules-culture-q5",
        part: 3,
        examiner: "Do strict rules help workers or limit them?",
        answers: { 6: "I think strict rules can help and also limit workers. Some rules are good, like safety rules, because they keep people safe. But too many rules make people feel like children, and they cannot do things in their own way. So I think rules should be clear but not too many.", 7: "I think it's a balance. Clear rules about safety and basic behaviour help everyone, and they make things fair. But when the rules are very strict about small things, like how long you spend at lunch, people feel controlled and lose motivation. So strict rules help a little, but too many limit workers.", 8: "It's a fine line, isn't it? Rules about safety and fairness are essential, and without them things can descend into chaos. But when a company micromanages everything from bathroom breaks to dress sense, people feel treated like children and their motivation drains away. So a bit of structure helps, but beyond that, strict rules tend to limit more than they protect." },
      },
      {
        id: "office-rules-culture-q6",
        part: 3,
        examiner: "Why do some companies allow casual clothes and flexible hours?",
        answers: { 6: "I think some companies allow casual clothes because workers feel more comfortable, and then they work better. And flexible hours are good for people who have a family or a long journey to work. If workers are happy, they stay in the company longer. So it is good for the company too.", 7: "I think it's mostly about keeping staff happy and attracting talent. Casual clothes make people feel more comfortable and less stressed, and flexible hours help them balance work with family or study. Companies that offer these things often find that people are more loyal and less likely to leave.", 8: "I think it's largely about attracting and keeping good people. Casual clothes make the place feel less hierarchical and more comfortable, and flexible hours let people fit work around family or a long commute. Given how competitive hiring is, these perks cost the company very little but make a big difference to morale. Happy staff tend to stay longer, which saves money in the long run." },
      },
      {
        id: "office-rules-culture-q7",
        part: 3,
        examiner: "What can companies do to reduce stress at work?",
        answers: { 6: "Companies can do some things to reduce stress. First, they should not give too much work to one person. Second, managers should listen to workers and be kind. Also, they can let people take breaks and rest. If workers feel safe, they will not be so stressed.", 7: "I think there are several things. Clear expectations and realistic deadlines make a big difference, because a lot of stress comes from not knowing what is expected. Managers should also be approachable, so people can speak up when they are struggling. And simple things like proper breaks and a quiet space help people recharge.", 8: "There's plenty they could do, really. Realistic deadlines and clear expectations would be a good start, because a lot of stress comes from guesswork and constantly shifting priorities. Managers should be approachable enough that people can admit when they're struggling without fear. Beyond that, decent breaks, a proper workload and maybe some flexibility about where people work all help. The best companies treat stress as a management issue, not a personal weakness." },
      },
    ],
  },
  "part-time-work-students": {
    title: "Part-time work and students",
    questions: [
      {
        id: "part-time-work-students-q1",
        part: 1,
        examiner: "Do many students in your country have part-time jobs?",
        answers: { 6: "Yes, many students in my country have part-time jobs. Some work in cafes or restaurants, and others give lessons to younger children. They work to get money for school and for their free time. It is not easy, but many students do it.", 7: "Yes, quite a lot of them do. Many students work in cafes, shops or restaurants at the weekend, and some tutor younger pupils. It's partly about money, but it's also a way to get experience. Balancing it with study can be tough, though.", 8: "Yes, it's very common. A lot of students work in cafes, shops or restaurants in the evenings or at weekends, and a fair number tutor younger kids. For some it's a necessity, for others it's about having their own money and a bit of independence. It can be a real juggling act with coursework, but most seem to manage." },
      },
      {
        id: "part-time-work-students-q2",
        part: 1,
        examiner: "How do young people get money for their free time?",
        answers: { 6: "I think young people get money for their free time in different ways. Many of them get money from their parents. Others work part-time jobs at the weekend. Some older students also get money from the government or from a scholarship. So they can go out with friends.", 7: "Mostly from their parents, I'd say, at least while they are still studying. A lot of them also work part-time, maybe in a cafe or a shop, to have their own money. Some get a little support from the government too. It varies a lot from family to family.", 8: "It varies quite a bit. A lot of students still get an allowance from their parents, especially if they're living at home. Others work part-time jobs, often in hospitality, so they've got their own money and a bit of independence. Some get a grant or scholarship. It really depends on the family's circumstances." },
      },
      {
        id: "part-time-work-students-q3",
        part: 1,
        examiner: "Is it hard to work and study at the same time?",
        answers: { 6: "Yes, I think it is hard to work and study at the same time. Work takes a lot of time and energy, so students are very tired. Then they do not have enough time to study, and they may get bad marks. But if they plan their time well, they can do both.", 7: "Yes, it can be really tough. If you work in the evenings and study during the day, you end up exhausted and it is easy to fall behind. It works better if the job is flexible and you plan your time carefully. Without good time management, something usually suffers.", 8: "It can be, yes. If you're working evenings and studying during the day, you end up permanently exhausted, and something usually slips, either your grades or your sleep. It's more manageable if the employer is flexible and you're disciplined about your schedule. But I've seen plenty of students burn out trying to do too much." },
      },
      {
        id: "part-time-work-students-q4",
        part: 2,
        examiner: "Describe a part-time job you had or would like to have. You should say: what the job is; when you did it or when you would do it; what tasks you did; and explain what you learned from it.",
        answers: { 6: "I would like to have a part-time job in a coffee shop. I can do it at the weekend, because I am busy at school on weekdays. I would make coffee, take orders and clean the tables. I think it is a good job for me because I like talking to people. I would learn how to make different drinks and how to work with a team. Also, I would get some money for my free time. I think it would be hard, but interesting.", 7: "I'd like to talk about a part-time job I actually had a couple of years ago. I worked in a small cafe near my college on Saturday mornings. My main tasks were taking orders, making simple drinks and cleaning the tables. I also helped with the stock at the end of the day. It was busier than I expected, and the first few weeks were quite stressful. But the staff were friendly and taught me a lot. The main thing I learned was how to stay calm when there are many customers and how to work as part of a team. I also got better at talking to people I didn't know. Honestly, the money was useful, but the experience was worth more.", 8: "A part-time job I had for about a year was working in a small cafe near my college, mostly on Saturday mornings and the odd weekday evening. I'd take orders, make coffee, clear tables and help with the stock at closing time. On a busy Saturday we'd have a queue out the door, and the first few shifts were a bit of a baptism of fire. Still, the team was lovely and they were patient with me. What I really took from it was how to stay composed when everything gets hectic and how to read customers. It also taught me to be on time and to pitch in when someone needed a hand. The pay wasn't much, but the experience was worth far more." },
      },
      {
        id: "part-time-work-students-q5",
        part: 3,
        examiner: "Should students work while they study?",
        answers: { 6: "I think students can work while they study, but not too much. A small part-time job is good because they get money and experience. But if they work many hours, they will be tired, and their study will be bad. So I think they should work only at the weekend or a few hours a week.", 7: "I think it depends on the student and the job. A few hours a week can be really positive, because you earn money, gain confidence and learn about the real world. But if the hours are long, it can affect your studies and your health. So balance is the key.", 8: "I think it's fine in moderation. A few hours a week gives students their own money, a bit of confidence and a taste of working life, all of which is valuable. The trouble is when the job takes over and study becomes an afterthought. So it very much depends on how flexible the employer is and how well the student manages their time. Done sensibly, I'd say it's a plus." },
      },
      {
        id: "part-time-work-students-q6",
        part: 3,
        examiner: "Is work experience more useful than classroom lessons?",
        answers: { 6: "I think both are useful, but work experience is a little more useful for some jobs. In work experience, you learn real things that you cannot learn from a book, like how to talk to customers. But classroom lessons are also important because you need to know the basics. So we need both.", 7: "I think they teach different things, so one isn't clearly better than the other. Workplace experience gives you practical skills like communication, teamwork and dealing with problems in real time. Classroom lessons give you the theory and background knowledge you need to understand why things work. Ideally, they should support each other.", 8: "I'd say they're complementary rather than one being better. Work experience teaches you the stuff nobody can put in a textbook, like how to handle a difficult customer or work as a team under pressure. Classroom lessons, on the other hand, give you the theory that explains why things work. Ideally, you'd have both. If I had to pick one, though, I'd lean towards experience for most practical jobs, because employers value it so heavily." },
      },
      {
        id: "part-time-work-students-q7",
        part: 3,
        examiner: "How can young people learn to manage money?",
        answers: { 6: "I think young people can learn to manage money in different ways. First, they can make a simple plan for their money each month. They can write down how much they get and how much they spend. Also, parents can teach them to save a little every week. Another good idea is to open a bank account and not buy things they do not need.", 7: "I think the main thing is learning to budget early. Young people should get into the habit of writing down what comes in and what goes out each month, and maybe setting aside a little for savings. Parents can help by giving pocket money and letting children make their own decisions, including mistakes. A few simple apps make it easier these days.", 8: "I think it has to start early, really. If you get into the habit of budgeting while you're still at school, tracking what comes in and what goes out, it becomes second nature. Parents can help by giving pocket money and letting kids make their own decisions, even the bad ones. It also helps to set aside a small amount for savings each month, however little it is. There are plenty of apps that make it straightforward, but the habit matters more than the tool." },
      },
    ],
  },
  "trains-planes-journeys": {
    title: "Trains, planes and long journeys",
    questions: [
      {
        id: "trains-planes-journeys-q1",
        part: 1,
        examiner: "Do you enjoy travelling by train?",
        answers: { 6: "Yes, I enjoy travelling by train. I think it is comfortable, and I can walk around or read a book. Also, I can look at the beautiful places from the window. Trains are sometimes slow, but I like the journey more than the plane.", 7: "Yes, I really do. I find trains much more relaxing than planes, because there's space to walk around and you can watch the countryside go by. You also arrive in the city centre instead of some airport far away. It's often cheaper too, especially if you book in advance.", 8: "Yes, I love it. There's something civilised about trains. You can stretch your legs, get a coffee and watch the countryside roll past. You arrive right in the centre rather than an hour outside it, and there's none of the hassle of security queues. It's not always cheaper, but for me it's a far nicer way to travel." },
      },
      {
        id: "trains-planes-journeys-q2",
        part: 1,
        examiner: "Do you feel excited or nervous about flying?",
        answers: { 6: "I feel a little nervous about flying. When the plane goes up and down, I feel scared. But I also feel excited because I can go to new places. So I feel both nervous and excited when I fly.", 7: "To be honest, a bit of both. Take-off makes me slightly nervous, even though I know it's perfectly safe. But once we're in the air I feel excited, because it means a trip is finally happening. I still prefer a window seat.", 8: "A bit of both, honestly. Take-off still makes my stomach flip, even though I know the odds of anything going wrong are tiny. Once we're up there, though, I'm usually excited, because being on a plane means a proper trip is under way. I always ask for a window seat so I can watch the clouds." },
      },
      {
        id: "trains-planes-journeys-q3",
        part: 1,
        examiner: "What do you do to pass the time on a long journey?",
        answers: { 6: "On a long journey, I usually listen to music or watch a film on my phone. Sometimes I read a book, or I sleep for an hour. I also bring some snacks and talk with my friends. Then the time passes more quickly.", 7: "I usually listen to music or a podcast for a while, and then read a book or watch something downloaded on my phone. If it's a really long trip, I'll try to sleep for a bit. And of course, snacks help. I always make sure I've downloaded everything before I leave, because the internet isn't always reliable.", 8: "I tend to download a podcast or two and a film before I set off, because the connection is never reliable. Aside from that, I'll read a bit and inevitably doze off for an hour. I always pack snacks as well. On a really long trip, a decent playlist and a good book can make the hours fly by." },
      },
      {
        id: "trains-planes-journeys-q4",
        part: 2,
        examiner: "Describe a long journey that you remember. You should say: where you went; how you travelled; what happened on the way; and explain why you remember it.",
        answers: { 6: "Last year, I took a long train journey to the north of my country. I went there with my best friend to visit a small town. The journey took about twelve hours. We sat by the window and watched the mountains, the rivers and many small villages. We also talked a lot and played some games. In the evening, we ate noodles on the train. It was a long and tiring trip, but I remember it because it was my first long journey with a friend. The views were beautiful, and we felt very happy.", 7: "I'd like to talk about a long train journey I took last year. I went to a small town in the north of the country with my best friend to visit his grandparents. We travelled by train, and honestly it took about twelve hours. The first few hours were exciting. We watched the mountains and the rice fields go by and chatted with a friendly family sitting opposite us. Later on, everyone got quiet and tired, and we played cards to stay awake. I remember it mainly because it was my first really long trip without my parents, and the scenery was stunning. It felt like a proper adventure, and I still think about it sometimes.", 8: "One long journey I remember well was an overnight train to the far north of the country. A close friend and I went to visit his grandparents in a small mountain town. It was about twelve hours, so we booked sleepers. We spent most of the evening by the window, watching the mountains and rice fields slide past, and we got talking to an elderly couple who shared their food with us. By midnight the carriage had gone quiet and we were playing cards to stay awake. It sticks in my mind because it was my first really long trip without my parents, and the scenery was breathtaking. It felt like a proper adventure, even though I arrived exhausted." },
      },
      {
        id: "trains-planes-journeys-q5",
        part: 3,
        examiner: "Is it better to travel long distances by train or by plane?",
        answers: { 6: "I think it depends on the distance. For a short trip, the train is better because it is comfortable and you do not need to go to the airport early. But for a very long distance, the plane is much faster. So I think the plane is better for long distances, and the train is better for short ones.", 7: "It depends on how far you're going, really. For a moderate distance, a train is often better, because it's comfortable and you arrive in the centre of the city. But for a really long trip, a plane saves you days. If the train journey is more than, say, ten hours, I'd probably fly.", 8: "It really depends on the distance and what you value. For anything up to a few hours, I'd take the train every time. It's more comfortable and it drops you right in the city centre. Beyond that, flying makes more sense because a train could eat up two days. If you've got the time and want to see the scenery, though, a long train journey can be an experience in itself." },
      },
      {
        id: "trains-planes-journeys-q6",
        part: 3,
        examiner: "Should train travel be cheaper than flying?",
        answers: { 6: "I think train travel should be cheaper than flying. Trains are better for the environment, because they do not make so much pollution. Also, many people cannot pay for expensive plane tickets. So if trains are cheaper, more people will use them, and the air will be cleaner.", 7: "I'd say yes, probably. Trains pollute less than planes, so making them cheaper would encourage people to choose a greener option. At the moment, flying is often the cheaper choice, which feels backwards. It would need government support, but it would help the environment in the long run.", 8: "In an ideal world, yes. Trains are far greener, and yet it's often cheaper to fly, which feels completely backwards. If governments made rail cheaper, or taxed flights more, more people would choose the train and emissions would drop. The catch is that rail networks are expensive to run, so it would need subsidies. Still, I think it's a sensible long-term investment." },
      },
      {
        id: "trains-planes-journeys-q7",
        part: 3,
        examiner: "How will people travel long distances in the future?",
        answers: { 6: "I think in the future, people will travel by faster trains and planes. Also, maybe there will be new kinds of transport that we do not know now. I think travel will be faster and easier, but it will also be more expensive. So I am not sure, but I think it will change a lot.", 7: "I think we'll see faster trains and planes, and probably more high-speed rail links between cities. There's talk of electric planes for short flights, though I'm not sure how soon that will happen. Overall, travel will probably become quicker and cleaner, but I imagine it will also be more expensive.", 8: "I suspect we'll see much more high-speed rail, especially in Europe and Asia, and possibly electric planes for short flights within the next couple of decades. Overnight sleeper trains may well make a comeback too, as people become keener to avoid short flights. I'd love to think we'll have something more revolutionary, but realistically it'll be faster, cleaner versions of what we already have. The big question is whether it'll become more affordable or even more expensive." },
      },
    ],
  },
  "hotels-camping-stays": {
    title: "Hotels, camping and places to stay",
    questions: [
      {
        id: "hotels-camping-stays-q1",
        part: 1,
        examiner: "Do you prefer hotels or small guest houses?",
        answers: { 6: "I prefer small guest houses. They are usually cheaper than hotels. Also, the people there are very friendly. I can learn more about the local area from them.", 7: "I usually go for small guest houses, to be honest. They tend to be cheaper and much more personal than big hotels. The owners often give you good tips about where to eat, which I really appreciate.", 8: "I'd pick a small guest house any day. You get a much warmer welcome, and the owners usually point you towards places that aren't in the guidebooks. Big hotels are comfortable, but they can feel a bit impersonal." },
      },
      {
        id: "hotels-camping-stays-q2",
        part: 1,
        examiner: "Would you like to go camping?",
        answers: { 6: "Yes, I would like to try camping. I enjoy nature, and it is nice to sleep outside. But I think it is hard when it rains.", 7: "I'd love to give it a go at least once. I like the idea of being close to nature and cooking outdoors. That said, I'm not sure I'd enjoy it if the weather turned bad.", 8: "I'd definitely like to try it, though I'm not sure I'd be a natural. The idea of waking up by a lake and cooking over a fire really appeals to me. I'd just pick a dry month, because camping in the rain sounds miserable." },
      },
      {
        id: "hotels-camping-stays-q3",
        part: 1,
        examiner: "Do you enjoy staying with family when you travel?",
        answers: { 6: "Yes, I enjoy it. It is cheaper than a hotel, and I can spend more time with my family. My aunt always cooks nice food for us.", 7: "Yes, I do. It saves money, and it's a good chance to catch up with relatives I don't see very often. The only downside is that I don't get much time to myself.", 8: "On the whole, yes. Nothing beats a home-cooked meal and a proper catch-up with relatives you rarely see. The trade-off is a bit less privacy, so I usually keep my stays fairly short." },
      },
      {
        id: "hotels-camping-stays-q4",
        part: 2,
        examiner: "Describe a place where you stayed during a trip. You should say: where it was; who you were with; what the room or place was like; and explain why you remember it.",
        answers: { 6: "I want to talk about a small guest house by the sea. It was in a quiet town about three hours from my city. I went there with my parents and my younger sister for a short holiday. The room was small but very clean. We had two beds, a fan and a window with a view of the beach. Every morning, the owner made us noodles and fresh fruit. I remember this place because the people were so kind. The owner showed us a secret path to a quiet beach. We went there every evening to watch the sunset. It was the best holiday of my year.", 7: "I'd like to talk about a little guest house I stayed in last summer. It was in a coastal town about four hours by train from my city. I went with two of my closest friends for a long weekend. The room was fairly basic, but it was spotless and had a small balcony that looked straight out to the sea. We had two beds and a tiny kitchen, which was really handy. The owner, an older lady, treated us like family. She cooked us breakfast every morning and drew a map of the best local restaurants. What I remember most is how peaceful it was. At night we could hear the waves from our beds, and in the morning the whole street smelled of fresh bread. It was a simple place, but the warmth of the people made it the most memorable stay I've had.", 8: "I'd like to talk about a guest house I stayed in a couple of summers ago. It was a small family-run place in a fishing town about four hours up the coast. I went there with two close friends for a long weekend, and none of us really knew what to expect. The room was simple but immaculate, with whitewashed walls, a wooden floor and a little balcony overlooking the harbour. The owner was an older woman who had lived there all her life, and she treated us like her own children. Every morning she set out fresh fruit, warm bread and strong coffee, then sat down with us and told us where to go. One afternoon she even lent us her old bicycles, which turned into the highlight of the trip. What sticks with me is how unhurried everything felt. We would come back in the evening to the sound of the sea and the smell of her cooking. It wasn't luxurious in any way, but the kindness we were shown there made it unforgettable, and by the time we left we had promised to come back." },
      },
      {
        id: "hotels-camping-stays-q5",
        part: 3,
        examiner: "How do big hotels change small towns?",
        answers: { 6: "Big hotels bring more visitors to small towns. This is good for shops and restaurants, because people spend money there. But they can also make prices higher, and sometimes the towns become too busy.", 7: "Big hotels can bring a lot of money into a small town. Local shops, cafes and taxi drivers all benefit from the extra visitors. On the other hand, they may push up prices and make the town lose some of its original character.", 8: "They're a mixed blessing, really. On the one hand, a big hotel can create jobs and bring steady income to local restaurants and shops. On the other, it can drive up rents, put pressure on local services and slowly turn a quiet town into a tourist resort. It depends a lot on how the town manages it." },
      },
      {
        id: "hotels-camping-stays-q6",
        part: 3,
        examiner: "Is cheap travel good for local people?",
        answers: { 6: "Yes, I think it is good. Cheap travel means more people can visit, so local people can sell more things. But sometimes cheap flights bring too many visitors, and that can be bad for the area.", 7: "Mostly yes, I'd say. Affordable travel lets more people see new places and helps local businesses earn more. However, if too many cheap flights arrive at once, it can put pressure on housing and the environment.", 8: "It's got its pros and cons. Cheap travel opens up the world to people who couldn't otherwise afford it, and it puts money into local pockets. The catch is that it can fuel overtourism, push up rents and strain local resources, so towns need careful planning to keep the benefits." },
      },
      {
        id: "hotels-camping-stays-q7",
        part: 3,
        examiner: "Why do some people prefer holidays at home?",
        answers: { 6: "Some people prefer holidays at home because it is cheaper. They do not need to pay for flights or hotels. Also, it is very relaxing, and they can sleep and spend time with their family.", 7: "There are a few reasons. First, staying at home saves a lot of money, especially when flights and hotels are expensive. Second, some people find travel stressful, so they just want a quiet week to rest and catch up with family.", 8: "Several things, I suppose. Cost is a big factor, since flights and hotels add up fast. Others simply find travel exhausting and prefer a quiet week at home with family. And with so many people working long hours, a week of doing nothing can feel like a real luxury." },
      },
    ],
  },
  "tourist-sights-guides": {
    title: "Tourist sights and local guides",
    questions: [
      {
        id: "tourist-sights-guides-q1",
        part: 1,
        examiner: "What famous place do visitors go to in your country?",
        answers: { 6: "Visitors usually go to Ha Long Bay. It is in the north of Vietnam. The bay has many beautiful islands and clean water. Many people take a boat trip there.", 7: "Most visitors go to Ha Long Bay, in the north. It's famous for its limestone islands and emerald water, and a lot of people take an overnight boat trip there. It really is as beautiful as the photos.", 8: "The obvious one is Ha Long Bay. It's a stunning stretch of coastline dotted with limestone islands, and most people do an overnight boat trip. It can get crowded, but seeing it at sunrise is something else." },
      },
      {
        id: "tourist-sights-guides-q2",
        part: 1,
        examiner: "Do you like exploring a new city alone or with a guide?",
        answers: { 6: "I prefer to explore a new city alone. I can walk slowly and stop where I want. It is more free, but sometimes I miss interesting facts about the places.", 7: "It depends on the city, really. If I have plenty of time, I prefer to wander around on my own because I can go at my own pace. But for a short visit, a guide is great because they explain the history.", 8: "I'd usually rather explore on my own. You stumble across little cafes and side streets you'd never find on a tour. That said, a good local guide is worth it for the history, so I often do one guided walk at the start and then branch out alone." },
      },
      {
        id: "tourist-sights-guides-q3",
        part: 1,
        examiner: "Do people take too many photos at famous places?",
        answers: { 6: "Yes, I think so. Many people take photos for a long time and do not look at the place. Sometimes they block the way for other visitors.", 7: "Yes, quite often. People spend so long trying to get the perfect shot that they barely look at the place. It can also be annoying for other visitors when they block the view.", 8: "Honestly, yes. You see people glued to their screens the whole time, and they barely take in the view. The irony is that they're so busy recording the moment that they miss it. I'm guilty of it too, though I try to take a few pictures and then put my phone away." },
      },
      {
        id: "tourist-sights-guides-q4",
        part: 2,
        examiner: "Describe a place in your country that visitors should see. You should say: where it is; what it looks like; what visitors can do there; and explain why you recommend it.",
        answers: { 6: "I want to talk about Hoi An, a small town in the centre of Vietnam. It is near the sea, about forty minutes from Da Nang. The old town has many yellow houses and old temples. At night, there are hundreds of colourful lanterns on the streets. Visitors can walk around the old town, take a boat on the river and try local food. They can also buy clothes made by local tailors. I recommend this place because it is very beautiful and peaceful. The people are friendly, and the food is cheap and delicious. The river is a nice place to walk in the evening. Many visitors say it is their favourite town in Vietnam.", 7: "I'd like to talk about Hoi An, which is a small historic town in central Vietnam. It's about forty minutes from Da Nang, so it's easy to reach. The old town is full of yellow colonial houses, old temples and a famous covered bridge. In the evening, hundreds of silk lanterns light up the streets, and it looks magical. There's plenty to do. Visitors can wander through the old quarter, take a boat along the river or rent a bike and ride to the rice fields nearby. The food is also excellent, especially the local noodles. The town is small enough to explore on foot, and evenings by the river are especially lovely, when the lanterns reflect on the water. I'd recommend it to anyone because it has a relaxed atmosphere and a lot of history, and it hasn't lost its local character despite being popular.", 8: "I'd like to talk about Hoi An, a small historic town on the coast of central Vietnam, about forty minutes from Da Nang. Its old town is a UNESCO site, and honestly it's one of the most photogenic places I've been to. The streets are lined with yellow French colonial houses, old wooden shopfronts and a striking covered bridge, and after dark hundreds of silk lanterns light up the river. There's plenty to keep visitors busy. You can wander the old quarter, take a boat down the river, cycle out to the rice fields or get a suit tailor-made in a day. The food is fantastic too, and the local noodles are famous for good reason. It's compact and easy to explore on foot, which makes it a wonderfully relaxing place to wander, and you could easily spend three or four days there without running out of things to do. I'd recommend it because it manages to feel both timeless and lively, and sitting by the river in the evening is hard to beat. You won't regret it." },
      },
      {
        id: "tourist-sights-guides-q5",
        part: 3,
        examiner: "What problems do famous places have with too many tourists?",
        answers: { 6: "Famous places have some problems with too many tourists. The streets become very crowded, and people cannot walk easily. Also, the old buildings can be damaged, and the rubbish is a big problem.", 7: "There are several problems. Places get extremely crowded, which makes them unpleasant for everyone, including local people. Historic buildings can also be damaged by so many visitors, and there is often a lot of litter and noise.", 8: "Quite a few, unfortunately. The crowds can overwhelm the site itself, so you end up queuing for hours and barely enjoying it. Locals often get priced out of their own neighbourhoods, and fragile buildings suffer from wear and tear. There's also the rubbish and noise, which slowly erode the very charm people came for." },
      },
      {
        id: "tourist-sights-guides-q6",
        part: 3,
        examiner: "Will phone apps replace human tour guides?",
        answers: { 6: "I think phone apps will not fully replace tour guides. Apps are useful for maps and information. But a human guide can answer questions and tell interesting stories. People still like to talk to a real person.", 7: "I don't think they'll replace guides completely. Apps are handy for finding your way and reading facts, but a real guide reads the mood of the group and shares personal stories. For simple sightseeing, apps may take over, but for a real experience people will still pay for a person.", 8: "Partly, perhaps. For basic information, apps have already taken a lot of work, and self-guided tours are getting very good. But a human guide brings something an app can't: personality, local knowledge and a sense of connection. I suspect apps will become the norm for quick sightseeing, while good guides remain in demand for deeper experiences." },
      },
      {
        id: "tourist-sights-guides-q7",
        part: 3,
        examiner: "How can visitors learn about local culture?",
        answers: { 6: "Visitors can learn about local culture in many ways. They can visit museums and old temples. They can also try local food and talk to local people. It is good to watch local festivals too.", 7: "I think the best way is to spend time with local people. For example, visitors can eat at small family restaurants, join a cooking class or visit a local market. Museums and festivals also help, but talking to ordinary people teaches you the most.", 8: "The best way is to actually spend time with locals. Eating at family-run places, joining a cooking class or simply chatting at a market will teach you more than any museum. Festivals and traditional performances are great too, as long as you watch respectfully. It helps if you learn a few phrases of the language, because people really appreciate the effort." },
      },
    ],
  },
  "souvenirs-local-crafts": {
    title: "Souvenirs, gifts and local crafts",
    questions: [
      {
        id: "souvenirs-local-crafts-q1",
        part: 1,
        examiner: "Do you buy souvenirs when you travel?",
        answers: { 6: "Yes, I do. I usually buy small things for my family and friends. I like to buy magnets or key rings. They are cheap and easy to carry.", 7: "Yes, I usually pick up a few small things. I tend to look for something practical, like a nice cup or a scarf, rather than things that just sit on a shelf. It's a way of remembering the trip.", 8: "I do, though only if something really catches my eye. I'd rather bring back a useful gift, like a hand-thrown mug or a local tea, than some plastic trinket. It's a nice way to share the trip with people at home." },
      },
      {
        id: "souvenirs-local-crafts-q2",
        part: 1,
        examiner: "What is a good gift to bring home for friends?",
        answers: { 6: "I think local food is a good gift. For example, I often buy coffee or sweets from the place I visit. My friends like it because they can eat or drink it together.", 7: "Local food or drink is usually a safe bet. Something like a nice coffee or a box of sweets goes down well, and it doesn't take up much space in your bag. Small handmade things are nice too.", 8: "Something edible is usually the safest bet, like a bag of local coffee or a box of sweets. Everyone appreciates it and it doesn't clutter up their home. If I know the person well, I might bring back a small handmade craft that means something." },
      },
      {
        id: "souvenirs-local-crafts-q3",
        part: 1,
        examiner: "Do you like things made by hand?",
        answers: { 6: "Yes, I like handmade things. They are special because each one is different. I think they show the skill of the person who made them.", 7: "Yes, I really do. Handmade things have a character that factory products don't, because you can see the effort that went into them. They also make lovely gifts.", 8: "Absolutely. There's something about a handmade object that factory goods just can't match. You can see the small imperfections that show a real person made it, and that gives it character. I'd much rather own a few of those than lots of mass-produced stuff." },
      },
      {
        id: "souvenirs-local-crafts-q4",
        part: 2,
        examiner: "Describe a handmade object or souvenir that you have. You should say: what it is; where it came from; when you got it; and explain why you keep it.",
        answers: { 6: "I have a small bamboo basket on my desk. I bought it in a market in Da Lat, a city in the mountains. I got it two years ago during a holiday with my friends. The basket is round and light. It has a lid with a small flower on top. A local woman made it by hand. I use it to keep my keys and coins. I keep it because it reminds me of that trip. It was a happy time, and the basket is very useful. I think it is also very pretty. I sometimes put a small plant in it. My friends also like it when they visit my room.", 7: "I'd like to talk about a small woven basket that I keep on my desk. It's made of bamboo, with a lid and a tiny flower pattern on top. I bought it from a market stall in Da Lat, a mountain town in Vietnam, about two years ago. I was on holiday with some friends, and we spent the morning walking around the market. A woman there was weaving baskets by hand, and she told me it took her several hours to finish one. I mostly use it to keep my keys and coins, so it's practical as well as pretty. I keep it because it reminds me of that trip and the people we met there. Whenever I travel, I look for similar handmade things, because they feel much more meaningful than factory souvenirs. It's a small thing, but it makes me smile whenever I see it.", 8: "I'd like to talk about a hand-woven bamboo basket that sits on my desk. It's only about the size of a grapefruit, with a lid and a delicate flower pattern woven into the top. I picked it up from a market stall in Da Lat, a mountain town in Vietnam, a couple of years ago, during a long weekend away with friends. The woman selling it was actually making another one as we spoke, and she told me it takes her several hours to weave each piece. When it's not being used, it holds my keys and spare change, so it's genuinely useful. What makes me keep it, though, is the memory attached to it. Every time I look at it, I think of that trip and her quiet pride in her work. I'd much rather have something like that than an expensive gadget, because it has a story and a face behind it. Friends often ask where I got it, which gives me a chance to tell them about the trip. It's a tiny object, but it carries a lot." },
      },
      {
        id: "souvenirs-local-crafts-q5",
        part: 3,
        examiner: "Why do tourists spend money on small souvenirs?",
        answers: { 6: "I think tourists buy souvenirs because they want to remember their trip. A small thing can make them happy later. Also, they want to give gifts to their family and friends.", 7: "Mostly to remember the trip, I think. A small object can bring back memories of a place years later. Others buy things as gifts for family and friends, so they can share the experience in a small way.", 8: "A few reasons. First, it's a way to hold onto the memory, because a small object can bring a holiday flooding back years later. Second, people like to bring something back for family and friends. And sometimes it's just the moment, a market stall, a bit of holiday mood and a few pounds that feels like nothing on the day." },
      },
      {
        id: "souvenirs-local-crafts-q6",
        part: 3,
        examiner: "Are handmade products more valuable than machine-made ones?",
        answers: { 6: "Yes, I think handmade products are more valuable. They take more time to make, and each one is different. Machine-made things are cheap and all the same. So I think it is good to pay more for something special.", 7: "In many ways, yes. A handmade item takes real skill and time, so it has more character and feels more special. Machine-made goods are cheaper and more consistent, of course, but they don't have the same personal touch.", 8: "I'd say so, at least in terms of character. A handmade piece carries the maker's time and skill, and no two are exactly alike. Machine-made products win on price and consistency, and there's room for both, but if you want something with a story, you'll pay more for the handmade version." },
      },
      {
        id: "souvenirs-local-crafts-q7",
        part: 3,
        examiner: "How do markets help local people?",
        answers: { 6: "Markets help local people in many ways. They give small sellers a place to sell their things. Farmers can sell their vegetables, and people can buy cheap food. Markets also bring visitors to the area.", 7: "Markets give local people a place to earn a living. Farmers and small sellers can sell directly to customers, without a big shop. They also bring visitors into the area, which helps nearby cafes and other businesses.", 8: "They're an economic lifeline, really. They give small producers and farmers a direct outlet to sell their goods without paying for a big shop, and they keep money in the local economy. They also act as a social hub, where people bump into each other and exchange news. And tourists love them, which brings more spending into the area." },
      },
    ],
  },
  "buses-metros-transport": {
    title: "Buses, metros and city transport",
    questions: [
      {
        id: "buses-metros-transport-q1",
        part: 1,
        examiner: "Do many people use buses in your city?",
        answers: { 6: "Yes, many people use buses in my city. Buses are cheap, and they go to many places. Students and old people use them a lot, because they do not have cars.", 7: "Yes, quite a lot of people do. Buses are cheap and run through most neighbourhoods, so many students and older people rely on them. However, they can be very crowded during rush hour.", 8: "They do, especially students and people who don't drive. The bus network is cheap and reaches most parts of the city, though it gets pretty packed at rush hour. Younger people often use ride-hailing apps instead when they can afford it." },
      },
      {
        id: "buses-metros-transport-q2",
        part: 1,
        examiner: "Would you like a metro line near your home?",
        answers: { 6: "Yes, I would love to have a metro line near my home. It is fast and it does not get stuck in traffic. I could go to work more quickly every day.", 7: "Definitely. A metro line nearby would be much faster and more reliable than sitting in traffic. I'd use it every day for work, and it would probably cut my journey time in half.", 8: "That would be fantastic. I'd use it every day without hesitation. Unlike buses, a metro never gets stuck in traffic, so I'd know exactly when I'd arrive. It would also be much better for the environment than driving." },
      },
      {
        id: "buses-metros-transport-q3",
        part: 1,
        examiner: "What do people do while they wait for transport?",
        answers: { 6: "Most people look at their phones when they wait. Some people listen to music or read the news. Older people sometimes talk to each other.", 7: "Mostly they're glued to their phones, checking messages or watching videos. Others listen to music or read a book. You also see people chatting with friends or just watching the traffic go by.", 8: "Nine times out of ten, they're scrolling on their phones. Some listen to a podcast or read, and a few just stare into space after a long day. It's become a nice little pocket of downtime, really, so I don't think anyone minds the wait much anymore." },
      },
      {
        id: "buses-metros-transport-q4",
        part: 2,
        examiner: "Describe a journey you took on public transport. You should say: where you went; what transport you used; what the journey was like; and explain why you remember it.",
        answers: { 6: "I want to talk about a bus journey to my hometown. Last summer, I went to visit my grandmother. The town is about two hours from the city. I took a small yellow bus from the bus station. The journey was a little slow because the bus stopped many times. But the seats were soft, and the driver played old music. I looked out of the window and saw rice fields and small villages. I remember this journey because the view was very beautiful. I also met an old woman who told me funny stories about her family. It was a simple trip, but I enjoyed it a lot.", 7: "I'd like to talk about a train journey I took last year. I was going to visit my grandmother in a small town about three hours from the city. I took the early morning train from the central station. The carriage was quiet and clean, and I had a seat by the window. The train moved slowly through rice fields and small villages, and at one point we passed over a long bridge across a river. The ticket was cheap and the journey was comfortable, so I just read a book and drank tea. I remember it because it was so relaxing. Normally travelling is stressful, but on that train I felt calm and completely switched off from work. The view out of the window was green the whole way, and I also met a friendly old man who told me all about the town's history.", 8: "I'd like to talk about a train journey I took last autumn. I was heading to a small coastal town about three hours from the city to visit my grandmother. I took the early train from the central station, mostly because I wanted to avoid the traffic on the road. The carriage was quiet and spotless, and I managed to get a seat by the window. We rattled through rice fields and tiny villages, and at one point the train crossed a long bridge over a wide river. It was cheap, comfortable and surprisingly peaceful, so I just read my book and worked my way through a cup of tea. What sticks with me is how calm it felt. Travelling usually stresses me out, but that morning was different. The view stayed green the whole way, and the gentle rocking of the train almost sent me to sleep. I even got chatting to an elderly gentleman who filled me in on the town's history. I'd happily do that journey again." },
      },
      {
        id: "buses-metros-transport-q5",
        part: 3,
        examiner: "Should cities limit the number of cars in the centre?",
        answers: { 6: "Yes, I think cities should limit cars in the centre. Too many cars make the air dirty and the streets noisy. If there are fewer cars, people can walk and ride bikes more safely.", 7: "I think so, yes. Too many cars make the centre noisy and polluted, and they make it dangerous for people on foot or on bikes. Limiting them usually works better if there are good buses and bike lanes, so people still have another way to get around.", 8: "Broadly, yes. City centres flooded with cars are noisy, polluted and unpleasant to walk around, so limiting traffic usually improves quality of life. The key is to offer good alternatives first, like reliable buses and safe cycle lanes. If you just ban cars without them, people resent it; if you give them options, it works surprisingly well." },
      },
      {
        id: "buses-metros-transport-q6",
        part: 3,
        examiner: "How can cities make public transport cheaper for everyone?",
        answers: { 6: "Cities can make public transport cheaper in different ways. The government can pay part of the cost from taxes. They can also make monthly tickets cheaper for students and old people. Sometimes free buses in the city centre can help too.", 7: "They could start by subsidising fares from public money, so the cost goes down for everyone. Another idea is cheaper monthly passes for students and older people, or even free travel at certain times. Making it cheaper usually works only if the service is reliable too.", 8: "The most straightforward way is to subsidise fares from the public purse, as many European cities do. They could also offer discounted monthly passes for students, pensioners and low-income families, or make short inner-city trips free. Of course, that only pays off if the service is frequent and reliable, otherwise people won't use it anyway." },
      },
      {
        id: "buses-metros-transport-q7",
        part: 3,
        examiner: "How can transport stay safe and comfortable when it is very busy?",
        answers: { 6: "I think cities need more buses and trains at busy times. This way, people do not have to stand too close. They also need good air conditioning and clear rules about safety.", 7: "The main thing is to run more buses and trains at peak times so it doesn't get so crowded. Clear announcements and good air conditioning help to keep people comfortable. Staff at busy stations can also keep things orderly and safe.", 8: "Running more frequent services at peak times is the obvious fix, because crowding is the root of most problems. Beyond that, clear announcements, sensible queuing and staff on the busiest platforms make a big difference. Good ventilation and air conditioning help too, especially in a hot climate. It's really about planning for the rush rather than reacting to it." },
      },
    ],
  },
  "housing-city-living": {
    title: "Housing and city living",
    questions: [
      {
        id: "housing-city-living-q1",
        part: 1,
        examiner: "What kind of housing is common in your city?",
        answers: { 6: "In my city, there are many apartments and small houses. Apartments are common in the centre, because land is expensive. In the areas outside the centre, there are more houses with gardens.", 7: "Mostly apartments, especially near the centre. A lot of newer buildings are high-rise blocks, while the older neighbourhoods have narrow townhouses. Houses with gardens are mostly further out, where land is cheaper.", 8: "It's mostly a mix. Near the centre you see modern apartment blocks and older narrow townhouses, often right next to each other. Further out, there are more family homes with small gardens. Like a lot of growing cities, it's changing fast, with new high-rises going up every year." },
      },
      {
        id: "housing-city-living-q2",
        part: 1,
        examiner: "Would you like to live in a very tall building?",
        answers: { 6: "I would like to try living in a tall building. The view from the top is very beautiful. Also, it is quiet because you are far from the street. But I am afraid of waiting for the lift in the morning.", 7: "I wouldn't mind it, actually. The views would be amazing, and it's usually quieter up high. Having said that, I'd worry about the lifts when they break down, and I'd miss having a garden.", 8: "I'd quite like to try it for a while. Waking up to a view over the whole city must be incredible, and you're well above the street noise. That said, I'd want a reliable lift and a good balcony, and I suspect I'd miss having a bit of outdoor space. It's the kind of thing I'd enjoy for a year or two." },
      },
      {
        id: "housing-city-living-q3",
        part: 1,
        examiner: "Is rent expensive where you live?",
        answers: { 6: "Yes, rent is very expensive in my city. A small apartment in the centre costs a lot of money. Many young people have to share a house with friends, or they live far from the centre.", 7: "Yes, it's become really expensive, especially in the centre. Most of my friends have to share a flat or live further out and commute, because a decent one-bedroom place takes up a huge part of their salary.", 8: "It's painfully expensive, to be honest, and it keeps creeping up. A decent one-bedroom flat near the centre swallows a huge chunk of an average salary, so most people my age either share or live further out and commute. It's probably the biggest worry for young people here." },
      },
      {
        id: "housing-city-living-q4",
        part: 2,
        examiner: "Describe a home or apartment in your city that you like. You should say: where it is; what it looks like; what is near it; and explain why you like it.",
        answers: { 6: "I want to talk about my aunt's apartment. It is in a quiet area about twenty minutes from the city centre. The apartment is on the sixth floor of an old building. It is not big, but it is very bright. It has a small kitchen, one bedroom and a balcony. There are many plants on the balcony. Near the building, there is a small market and a bus stop. There is also a park across the street. I like this apartment because it feels like home. My aunt always cooks when I visit, and I can sit on the balcony and watch people in the park. It is simple, but it is very comfortable.", 7: "I'd like to talk about my aunt's apartment, which I really like. It's in a quiet residential area about twenty minutes from the city centre. She lives on the sixth floor of an older building, and the flat is small but full of light. There's a simple kitchen, one bedroom and a little balcony covered in plants. The location is great, because there's a small market and a bus stop just round the corner, and a park across the road. I like it because it feels so cosy and lived-in. Whenever I visit, my aunt cooks a big meal, and we sit on the balcony watching people walk through the park. She keeps fresh flowers on the table and old family photos on the wall. The rooms are small, but everything has a place and the whole flat smells of whatever she is cooking. It's nothing fancy, but it's the most welcoming home I know.", 8: "I'd like to talk about my aunt's apartment, which I've always really liked. It's in a quiet residential neighbourhood about twenty minutes from the city centre, on the sixth floor of a slightly ageing building. The flat itself is compact, but it's flooded with natural light, and she's filled it with plants. There's a modest kitchen, one bedroom and a little balcony that looks out over a park. The location is a real plus, since there's a market and a bus stop right round the corner. What I love most, though, is the atmosphere. It feels warm and lived-in rather than showy. Whenever I visit, she cooks a huge meal and we sit out on the balcony watching the neighbourhood go by. She keeps fresh flowers on the table and old family photos on the wall, and somehow every corner feels cared for. It's the kind of place where you kick off your shoes and instantly relax. It's modest, but to me it's the most welcoming home I know." },
      },
      {
        id: "housing-city-living-q5",
        part: 3,
        examiner: "Why is it hard for young people to buy a home in big cities?",
        answers: { 6: "I think it is hard because houses in big cities are very expensive. Young people do not earn enough money to buy one. Also, they often have to pay rent, so they cannot save much each month.", 7: "There are a few reasons. House prices have risen much faster than wages, so saving for a deposit takes years. On top of that, rent eats up a large part of a young person's salary, which makes it even harder to put money aside.", 8: "It's a combination of things. Prices have shot up far faster than wages, so a deposit now takes a decade of saving for many people. High rents make it even harder to put anything aside, and there's fierce competition for the few affordable places. Add student debt and insecure jobs, and it's no wonder so many young people feel locked out of the market." },
      },
      {
        id: "housing-city-living-q6",
        part: 3,
        examiner: "Should cities build taller buildings or spread outwards?",
        answers: { 6: "I think cities should build taller buildings. Then they can keep parks and farms near the city. If cities spread out, people need cars to travel, and that is bad for the environment.", 7: "I'd lean towards taller buildings, up to a point. Building upwards protects green space and keeps journeys shorter, which is better for the environment. But spreading out can work if there is good public transport to connect the new areas.", 8: "On balance, I'd say building upwards is the lesser evil, as long as it's well planned. It preserves green space and keeps commutes short, which is much better for the environment. Spreading out only works if you have excellent public transport, otherwise you just create car-dependent suburbs. Ideally, you'd do a bit of both in a sensible way." },
      },
      {
        id: "housing-city-living-q7",
        part: 3,
        examiner: "Do people in flats miss gardens, and what can cities do about it?",
        answers: { 6: "Yes, I think people in flats miss gardens. Many people want to grow plants or sit outside in the sun. Cities can build small gardens on the roofs of buildings. They can also make more parks near flats.", 7: "I think many do, especially families with children. Having no outdoor space can feel quite limiting. Cities can help by creating rooftop gardens and shared allotments, and by making sure there's a good park within walking distance of every block.", 8: "Plenty do, especially families with young children, because a bit of outdoor space makes a real difference. Cities can respond by turning rooftops into gardens, setting up shared allotments and making sure every block has a decent park within walking distance. Some cities even give residents small plots to grow vegetables. It doesn't fully replace a garden, but it helps a lot." },
      },
    ],
  },
  "public-places-libraries": {
    title: "Public places and libraries",
    questions: [
      {
        id: "public-places-libraries-q1",
        part: 1,
        examiner: "Do you use libraries?",
        answers: { 6: "Yes, I use the library near my home. I go there to borrow books and to study in a quiet place. Sometimes I use the computers there too. It is free and very useful.", 7: "Yes, I do, though not as often as I'd like. I mostly go to borrow books and to study in a quiet corner. It's also great for using the free computers and printing documents when I need to.", 8: "I do, and I actually think they're underrated. I go there to borrow books and to study somewhere quiet, and I've also used the free computers and printing. For a place that costs nothing, it offers a lot, especially if you don't have a quiet space at home." },
      },
      {
        id: "public-places-libraries-q2",
        part: 1,
        examiner: "Are there open squares or plazas in your city?",
        answers: { 6: "Yes, there are some open squares in my city. One is near the river, in the centre. People go there to walk, meet friends or sit on the benches at the weekend. In the evening, children play there.", 7: "Yes, there are a couple, and they're popular. The main one is near the river in the centre, and people go there to walk, meet friends or just sit on a bench. At weekends there are often small events or a night market.", 8: "There are, though not as many as I'd like. The main square is right by the river in the centre, and it's always busy: people meet friends, grab coffee and watch the world go by. At weekends there's often a small market or a live band. It's one of the few places in the city where everyone seems to mix." },
      },
      {
        id: "public-places-libraries-q3",
        part: 1,
        examiner: "Are community centres useful for people?",
        answers: { 6: "Yes, community centres are very useful. They give people a place to meet and learn new things. For example, children can take art classes there, and old people can do exercise. Also, classes are usually cheap.", 7: "Yes, I think they're really useful. They offer cheap classes, sports and social activities, which bring people together. They're especially valuable for older people who might otherwise feel lonely.", 8: "Very. They're one of the few genuinely affordable places left where people can meet, learn something new or just get out of the house. You get everything from art classes to exercise sessions, and it's usually a mix of ages and backgrounds. For older people in particular, they can be a real lifeline." },
      },
      {
        id: "public-places-libraries-q4",
        part: 2,
        examiner: "Describe a public place in your city where people like to meet. You should say: where it is; what is there; who goes there; and explain why you like it.",
        answers: { 6: "I want to talk about a small park near my house. It is in the centre of my area, next to a big market. The park has many trees and benches. There is also a small playground for children and a few food stalls. In the evening, the lights make it look nice. Many people go there. Young people meet their friends, and old people sit and talk. Families bring their children to play. I like this park because it is free and friendly. I can walk to it in five minutes, and I always meet someone I know there. It is a good place to relax after work.", 7: "I'd like to talk about a small park near my home, which is where everyone in the area seems to meet. It's right in the middle of the neighbourhood, next to a busy market, so it's easy to find. There are plenty of trees and benches, a little playground for children and a few food stalls in the evening. You see all kinds of people there. Young people meet their friends after work, older people sit and chat on the benches, and parents bring their kids to run around. I like it because it's free, it's close enough to walk to and it feels really friendly. Whenever I go there, I bump into someone I know. There's a small fountain in the middle that children love, and there's always someone playing music or walking a dog. On a warm evening, it has a lovely atmosphere.", 8: "I'd like to talk about a small park near my home that has become the heart of the neighbourhood. It's right in the middle of the area, next to a busy market, so it's impossible to miss. There's a canopy of old trees, plenty of benches, a little playground and a handful of food stalls that set up in the evening. It draws everyone: young people meeting friends after work, pensioners chatting on the benches, and parents chasing their kids around the playground. What I love about it is the mix. On any given evening you'll see all ages and backgrounds in the same space, which is rare in a big city. It's free, it's a five-minute walk away, and you're pretty much guaranteed to bump into someone you know. There's a small fountain in the middle where children splash about, and the food stalls sell grilled snacks that smell amazing. It's the kind of spot where you can sit for an hour and never get bored. On a warm evening, the atmosphere is wonderful." },
      },
      {
        id: "public-places-libraries-q5",
        part: 3,
        examiner: "How should governments spend money on public places?",
        answers: { 6: "Governments should spend money on parks and libraries. They should make them clean and safe for everyone. Also, they should put some money into small local places like playgrounds, because families need them.", 7: "I think they should focus on places that everyone can use for free, like parks, libraries and community centres. Keeping them clean and safe is important too. It's better to invest in a few good local spaces than one grand project in the centre.", 8: "They should prioritise places that are free and open to everyone, like parks, libraries and community centres. I'd rather see a decent budget spread across many local neighbourhoods than one flashy project in the centre. Money should go towards maintaining existing spaces too, not just building new ones, and towards good lighting and safety so people actually feel comfortable using them." },
      },
      {
        id: "public-places-libraries-q6",
        part: 3,
        examiner: "Will libraries still be needed in the future?",
        answers: { 6: "Yes, I think libraries will still be needed. Not everyone has money for books or a computer at home. Libraries give people free information and a quiet place to study. They are important for students and old people.", 7: "I think so, yes, but their role will change. Books may become less important, but they still provide free internet, study space and help for people who can't afford these things. They may become more like community centres than book lenders.", 8: "I think they'll survive, but they'll evolve. Borrowing books will become a smaller part of what they do, while free internet access, quiet study space and digital help will matter more. In cities where plenty of people can't afford a laptop or a quiet room at home, a library is often a lifeline. I suspect they'll look more like hybrid community hubs in the future." },
      },
      {
        id: "public-places-libraries-q7",
        part: 3,
        examiner: "Why do cities need free places for everyone?",
        answers: { 6: "I think cities need free places because not everyone has money. Poor people and children need safe places to go and relax. Free parks and libraries also help people from different backgrounds meet each other.", 7: "Because cities can be expensive, and not everyone can afford cafes or clubs. Free places give everyone a chance to relax, meet people and enjoy the city. They also help bring different kinds of people together, which is good for the community.", 8: "Because a city belongs to everyone, not just those who can pay. Free places give people with very little money a dignified option: somewhere to sit, meet friends or take the kids. They also mix people from different backgrounds, which builds a sense of belonging. Take them away and a city quickly feels exclusive and divided." },
      },
    ],
  },
  "roads-bikes-safety": {
    title: "Roads, bikes and road safety",
    questions: [
      {
        id: "roads-bikes-safety-q1",
        part: 1,
        examiner: "Is cycling popular in your area?",
        answers: { 6: "Yes, cycling is quite popular in my area. Many students ride bikes to school. In the early morning, you can see many people cycling to work. But there are not many bike lanes, so it is a little dangerous.", 7: "It's becoming more popular, especially with students and young office workers. You see a lot of people cycling in the morning. However, there aren't many cycle lanes, so many people still feel unsafe on the roads.", 8: "It's on the rise, actually, particularly among students and younger office workers. The city has started adding a few cycle lanes, which helps. Still, cycling on the main roads can be nerve-racking because drivers aren't used to sharing the road with bikes." },
      },
      {
        id: "roads-bikes-safety-q2",
        part: 1,
        examiner: "Do drivers in your city drive safely?",
        answers: { 6: "I do not think drivers in my city drive very safely. Many people drive too fast, and some do not stop for people who are crossing the road. Also, many drivers use their phone while they drive.", 7: "To be honest, not really. People drive quite aggressively, and a lot of them use their phones while driving. They don't always give way to pedestrians either, so crossing the road can be a bit stressful.", 8: "Not particularly, I'm afraid. People tend to drive aggressively, and you see a lot of phone use at the wheel. Drivers don't always give way to pedestrians either, so crossing the road can be stressful. Rush hour brings out the worst in everyone. It's not that people are reckless on purpose, I think, but the roads are chaotic and enforcement is weak." },
      },
      {
        id: "roads-bikes-safety-q3",
        part: 1,
        examiner: "What is dangerous about crossing busy roads?",
        answers: { 6: "Crossing busy roads is dangerous because there are many cars and motorbikes. Sometimes drivers do not stop for people. Also, the traffic is fast, and it is hard to see both sides. Children and old people can easily have accidents.", 7: "There are a few dangers. Drivers often don't stop for pedestrians, especially if they are turning a corner. The traffic moves fast, and in some places there are no crossings or traffic lights, so you have to judge the gap yourself, which is risky.", 8: "It's risky for several reasons. Drivers don't always stop, especially when turning, and the traffic moves fast in both directions. In many places there are no proper crossings or lights, so you're essentially guessing when it's safe. Add motorbikes weaving between lanes and poor street lighting at night, and it's no surprise accidents happen." },
      },
      {
        id: "roads-bikes-safety-q4",
        part: 2,
        examiner: "Describe a road or route that you use often. You should say: where it is; what is along it; why you use it; and explain what you would improve about it.",
        answers: { 6: "I want to talk about a road near my home. I use it every day when I go to work. It starts near my house and goes to the city centre. It takes about fifteen minutes by motorbike. On this road, there is a big market, some shops and a school. In the morning, it is very busy because many parents take their children to school. I use this road because it is the fastest way to my office. But I would like to change one thing. There are no bike lanes, and the road is narrow. I would make it wider and add a lane for bicycles.", 7: "I'd like to talk about a road near my home that I use almost every day. It runs from my neighbourhood to the city centre and takes about fifteen minutes by motorbike. Along the way, there's a busy market, a row of small shops and a primary school. In the morning it's packed with parents dropping off their kids, so it can be quite slow. I use it because it's the most direct route to my office. If I could improve one thing, I'd widen it and add a proper bike lane. At the moment there are no lanes at all, so cyclists and motorbikes share the road with cars, which feels quite dangerous, especially near the school gate in the morning. In the rain it gets even worse, because the road floods near the market and everyone slows to a crawl.", 8: "I'd like to talk about a road near my home that I use almost every day. It runs straight from my neighbourhood into the city centre, and it takes about fifteen minutes by motorbike. Along the way you pass a busy morning market, a row of small shops and a primary school. In the morning it's absolute chaos, with parents dropping kids off and everyone trying to get to work at once. I use it because it's the most direct route to my office, and there's no sensible alternative. If I could change one thing, I'd widen it and add a proper cycle lane. Right now there are no lanes at all, so bicycles, motorbikes and cars all jostle for space, which feels dangerous, especially when it rains. A decent pavement would help too, because at the moment pedestrians walk right on the edge of the road, and near the school there is nowhere for children to cross safely. Even better lighting would make the evening commute less stressful. Honestly, a proper redesign would make the whole commute safer and far more pleasant." },
      },
      {
        id: "roads-bikes-safety-q5",
        part: 3,
        examiner: "How can cities get more people to ride bikes?",
        answers: { 6: "I think cities can get more people to ride bikes by building safe bike lanes. They can also put bikes for rent near stations and offices. It is good to have places where people can park their bikes safely too.", 7: "Building safe, connected cycle lanes is the most important thing, because many people are simply afraid of the traffic. Cities can also set up cheap bike-sharing schemes and provide secure parking at stations and offices. Free cycling lessons for adults would help too.", 8: "The biggest barrier is safety, so cities need proper, connected cycle lanes that don't just stop in the middle of nowhere. Bike-sharing schemes and secure parking at stations make it far more practical, and free lessons for adults help too. Add a bit of financial encouragement, like tax breaks for buying a bike, and you'd see a real shift." },
      },
      {
        id: "roads-bikes-safety-q6",
        part: 3,
        examiner: "Should cities lower speed limits in all streets?",
        answers: { 6: "I think cities should lower speed limits in some streets, especially near schools and markets. This makes the roads safer for children and old people. But in big streets with no houses, the limit can stay the same.", 7: "Not in every single street, no. Lower limits make sense near schools, hospitals and busy shopping streets where people are walking. On main roads, though, it could just cause traffic jams, so I'd prefer to see lower limits where they matter most.", 8: "I'd say it depends on the street. Around schools, hospitals and residential areas, lower limits clearly save lives and make walking and cycling more pleasant. On big arterial roads, though, a blanket low limit would just cause gridlock. The smarter approach is to lower speeds where people mix with traffic, and enforce it properly." },
      },
      {
        id: "roads-bikes-safety-q7",
        part: 3,
        examiner: "What will change when cars drive themselves?",
        answers: { 6: "I think many things will change. People will have more free time in the car, so they can read or rest. There will be fewer accidents, because computers do not get tired or angry. But some drivers may lose their jobs, and that is a problem.", 7: "A lot will change, I imagine. People will be able to read or relax while travelling, and there could be far fewer accidents caused by tired or careless drivers. On the other hand, professional drivers may lose their jobs, and cities will need new rules to keep the roads safe.", 8: "Plenty, if it ever becomes widespread. Commuters could reclaim their travel time, and accidents caused by tiredness or distraction should drop dramatically. Parking in the city centre might shrink, as cars could park themselves further out. On the flip side, drivers and couriers will face job losses, and cities will need new rules about liability and safety. It's exciting, but it won't be painless." },
      },
    ],
  },
  "pets-animal-care": {
    title: "Pets and animal care",
    questions: [
      {
        id: "pets-animal-care-q1",
        part: 1,
        examiner: "What pet would you like to have?",
        answers: { 6: "I would like to have a small dog. Dogs are friendly and they love to play. Also, I can take a dog for a walk every day. It is good for my health too.", 7: "I'd love to have a dog, probably a small one that doesn't need a huge garden. Dogs are loyal and they'd get me out for a walk every day. The only problem is that my flat is quite small, so I'd have to think about it carefully.", 8: "I'd love a dog, ideally a medium-sized rescue, once my living situation is settled. Dogs are such good company, and having one would get me out walking every day. The catch is that I travel a fair bit and live in a flat, so I'd want to be sure I could give it the time and space it deserves." },
      },
      {
        id: "pets-animal-care-q2",
        part: 1,
        examiner: "Do children learn anything from having a pet?",
        answers: { 6: "Yes, I think children learn a lot from pets. They learn to take care of another living thing. They also learn to be responsible and kind. For example, they have to feed the pet and clean its home every day.", 7: "Yes, definitely. Looking after a pet teaches children responsibility and patience, because they have to feed it and care for it every day. It can also help them understand how animals feel and how to treat them gently.", 8: "Without a doubt. A pet teaches children responsibility and empathy in a way that's hard to replicate. They learn that another living creature depends on them, and that missing a feed has consequences. It also introduces them to the idea of loss eventually, which is a hard but important lesson." },
      },
      {
        id: "pets-animal-care-q3",
        part: 1,
        examiner: "Do zoos help or hurt animals?",
        answers: { 6: "I think zoos can help and hurt animals. Good zoos look after sick animals and protect rare ones. Children can see animals they cannot see in real life. But some zoos are small, and the animals do not have enough space. That is bad for them.", 7: "It's a bit of both, I think. Good zoos can protect endangered species and teach children about wildlife. But if the animals are kept in small, boring enclosures, it's really unfair to them. So it depends a lot on how the zoo is run.", 8: "It's a mixed picture. Well-run zoos do invaluable conservation work and protect species that wouldn't survive in the wild, and they can inspire children to care about nature. But there's no denying that many animals suffer in cramped, unnatural enclosures. I'd say zoos can be justified if the standards are high and conservation comes first, but bad zoos should be shut down." },
      },
      {
        id: "pets-animal-care-q4",
        part: 2,
        examiner: "Describe a pet or animal that you know well. You should say: what animal it is; whose pet it is or where it lives; what it looks like and does; and explain why you like it.",
        answers: { 6: "I want to talk about my neighbour's dog. His name is Milo, and he is a small brown dog. My neighbour lives in the flat next to mine, so I see Milo almost every day. He is very small and has short legs. He has big ears and a short tail that always moves. Milo loves to run and play with a ball. When I come home, he runs to the door and makes happy sounds. I like him because he is very friendly and funny. When I am tired, Milo always makes me smile. Sometimes my neighbour asks me to walk with him, and I enjoy it.", 7: "I'd like to talk about my neighbour's dog, Milo. He's a small brown dog with short legs, big ears and a tail that never stops moving. My neighbour lives in the flat next door, so I see him almost every day. He's incredibly playful and loves nothing more than chasing a tennis ball around the small garden behind the building. Whenever I come home, he rushes to the gate and makes these happy little noises. I like him because he's so cheerful and friendly. Even on a bad day, seeing him wagging his tail makes me smile. Sometimes my neighbour asks me to look after him for a few hours, and I always say yes. He's a little dog, but he has a huge personality, and the whole street seems to know him by name. He loves children and is always gentle with them.", 8: "I'd like to talk about my neighbour's dog, Milo, who I've got to know very well over the last couple of years. He's a small brown terrier with stubby legs, enormous ears and a tail that never, ever stops wagging. My neighbour lives in the flat next door, so I see him several times a day. He's extraordinarily playful and would chase a tennis ball until he dropped, and he has a funny habit of barking at the pigeons on the roof. Whenever I come home, he rushes to the gate and greets me like I've been away for months. I love that about him. He's so uncomplicated and cheerful, and seeing him instantly lifts my mood. My neighbour sometimes asks me to dog-sit when she's away, and I jump at the chance. He's tiny, but he's got a huge personality, and half the street knows him by name. He's also surprisingly good with children, which makes him popular with the families nearby. He's honestly one of the highlights of my day." },
      },
      {
        id: "pets-animal-care-q5",
        part: 3,
        examiner: "Should cities allow all kinds of pets in apartments?",
        answers: { 6: "No, I do not think cities should allow all kinds of pets in apartments. Some animals, like big dogs, need a lot of space. Also, some pets can be noisy and disturb the neighbours. But small animals like cats and fish are fine.", 7: "Definitely not all of them. Small pets like cats, rabbits or fish are fine in flats, but big dogs or exotic animals really need more space and special care. It makes sense for buildings to have clear rules, as long as they're reasonable.", 8: "No, I don't think so. Small animals like cats, rabbits and fish are fine in a flat, but keeping a large dog or an exotic pet cooped up in a tiny apartment isn't fair on the animal or the neighbours. Sensible rules make sense, as long as they're based on the animal's welfare rather than a blanket ban." },
      },
      {
        id: "pets-animal-care-q6",
        part: 3,
        examiner: "What can people do to protect wild animals near cities?",
        answers: { 6: "People can do some simple things to protect wild animals. They should not throw rubbish in parks, because animals can eat it and get sick. They should not cut down all the trees, because animals need trees for their homes. Also, people should not feed wild animals.", 7: "There are several things people can do. They can keep parks and green areas clean and avoid littering, because rubbish harms wildlife. It's also important not to feed wild animals, so they don't become dependent on people. Protecting trees and small green spaces helps too.", 8: "A lot of it comes down to everyday habits. People should avoid littering, since plastic and food waste harm wildlife, and never feed wild animals, because it makes them dependent and bold. Cities can help by preserving green corridors and trees, and people can push for that locally. Keeping cats indoors at night and helping animals cross busy roads safely, for example with small tunnels under roads, also makes a real difference." },
      },
      {
        id: "pets-animal-care-q7",
        part: 3,
        examiner: "Are animal parks good for children?",
        answers: { 6: "Yes, I think animal parks are good for children. Children can see animals and learn about nature. They can also learn to care for animals. But parents must teach children to be gentle and not to feed animals too much.", 7: "Generally yes, I think so. Seeing animals up close is exciting for children and it helps them learn about nature and caring for animals. As long as the park treats the animals well, it's a lovely day out.", 8: "On the whole, yes, as long as the animals are well cared for. There's something magical about a child seeing a cow or a sheep up close rather than on a screen. It's a chance to learn about nature and empathy. That said, parents should make sure the park respects its animals rather than treating them as entertainment." },
      },
    ],
  },
  "board-games-puzzles": {
    title: "Board games and puzzles",
    questions: [
      {
        id: "board-games-puzzles-q1",
        part: 1,
        examiner: "Did you play board games as a child?",
        answers: { 6: "Yes, I did. I played many board games with my brother and my cousins. We played Monopoly and Snakes and Ladders at the weekend. It was very fun, and we sometimes played for hours.", 7: "Yes, quite a lot, actually. My family had a stack of board games, and we often played Monopoly or Scrabble on Sunday afternoons. I think that's where I first learned to lose gracefully, because my older cousin beat me almost every time.", 8: "Oh, absolutely. Board games were a bit of a weekend ritual in our house. We'd clear the table after lunch and dig out Monopoly or Cluedo, and the games often dragged on well into the evening. Looking back, it was less about winning and more about the banter around the table." },
      },
      {
        id: "board-games-puzzles-q2",
        part: 1,
        examiner: "Do you enjoy puzzles or word games?",
        answers: { 6: "Yes, I enjoy word games. I often play them on my phone before I sleep. They are easy and fun, and they help me learn some new words.", 7: "I do, especially word puzzles. I usually do a crossword or a word game on my phone during my commute, and I find it quite satisfying when I finally work out a tricky clue. It's a nice way to switch off from work.", 8: "Yes, I'm a bit hooked on them, to be honest. I start the day with a quick word puzzle over breakfast, and I love the moment when a clever clue suddenly clicks. Sudoku is a different story, though. I gave up on numbers a long time ago. Word games are much more my thing, and they feel like a proper little brain workout." },
      },
      {
        id: "board-games-puzzles-q3",
        part: 1,
        examiner: "Do you like to win when you play games?",
        answers: { 6: "Yes, I like to win. When I win, I feel very happy. But I also think it is important to be friendly. I do not get angry when I lose.", 7: "Well, everyone likes winning, don't they? I'm not a sore loser, but I do play to win, and I get quite competitive when the game is close. Still, I'd rather have a fun evening with friends than win every single round.", 8: "I'd be lying if I said no. I'm quietly competitive, and winning gives me a real buzz, especially if it's a close finish. That said, I've learned to keep it in check over the years, because nobody enjoys playing with someone who takes it too seriously. These days the banter around the table is half the fun for me." },
      },
      {
        id: "board-games-puzzles-q4",
        part: 2,
        examiner: "Describe a game that you enjoy playing. You should say: what the game is; who you play it with; how it is played; and explain why you enjoy it.",
        answers: { 6: "I want to talk about a card game called Uno. I usually play it with my friends at the weekend, after dinner. The game is easy to play. Every player has some cards, and we take turns to put a card on the table. The card must have the same colour or number as the card before it. There are also special cards. For example, some cards make the next person miss a turn, or change the direction of the game. If you cannot play, you take a new card from the middle. I like this game because it is fun and exciting. When someone has only one card, everyone is nervous, and people try to stop them. We laugh a lot when we play, and it is not expensive, so we can play many times.", 7: "I'd like to talk about a board game called Codenames, which I play quite often with a group of friends. It's a team game. There are cards with words on the table, and one person from each team gives a clue, like one word and a number. Then their teammates have to guess which words on the table match the clue, so it's really about thinking the same way as your partner. We usually play it at someone's flat on a Friday night, with snacks and plenty of tea. What I enjoy most is the moment when the clue is clever and everyone suddenly gets it. It's a game about language and teamwork, not luck, so we always end up talking about the best clues afterwards. It's also very easy to teach new people, so our group keeps growing. We've had some hilarious arguments over clues that were too clever for their own good, and nobody has ever said no to a game.", 8: "I'd like to talk about a board game called Catan, which has become a bit of a tradition among my friends. For anyone who hasn't played it, the idea is that you settle on an island, build roads and villages, and trade resources like wood and wheat with the other players. What makes it interesting is that there's a bit of everything: strategy, negotiation and a fair amount of luck with the dice. I usually play with three or four close friends at my place on a Saturday evening, and a game can easily take two hours. We always order food and the table ends up covered with cards and tiny wooden pieces. I enjoy it because no two games are the same. One week you might be quietly building your roads, and the next you're trying to talk everyone into a trade that suits you. It's a great excuse to sit around a table, have a laugh and really talk to each other, which doesn't happen much when everyone is on their phones. By the end of the night, nobody is in a hurry to leave." },
      },
      {
        id: "board-games-puzzles-q5",
        part: 3,
        examiner: "Do games teach people useful skills?",
        answers: { 6: "Yes, I think games can teach some useful skills. For example, chess helps people to think carefully. Team games teach people to work with other people. Also, people learn to wait for their turn. So games are good for the mind, I think. They can also help people to make friends.", 7: "Yes, I think they do. Many games teach you to think ahead, manage your resources and handle losing, which are useful skills in real life. Even a simple card game can teach people to pay attention and to stay calm under pressure. I also think games are a good way to practise problem solving with other people, because you have to listen and explain your ideas quickly. Of course, nobody plays just to learn, but the benefits are there.", 8: "I think they do, although it depends on the game. A lot of modern board games are really exercises in planning and weighing up risks. You have to decide where to spend your money, when to take a risk, and how to work with other people, and all of that translates well into real life. Games also teach people how to lose without falling apart, which I'd argue is just as valuable. And with team games, you learn to communicate clearly under pressure, because you only have a few seconds to give a clue and nobody can read your mind. None of this feels like studying, of course, which is probably why it works." },
      },
      {
        id: "board-games-puzzles-q6",
        part: 3,
        examiner: "Are board games better than computer games for young people?",
        answers: { 6: "I think board games are better for young people. When they play board games, they sit together and talk. They also learn to wait for their turn. Computer games are fun, but they are alone in front of a screen. So I think board games are better for children.", 7: "I wouldn't say better, exactly, because both have advantages. Board games bring people together around a table, and young people learn to talk, laugh and wait their turn. Computer games, on the other hand, can be very creative and let you play with friends online. In my opinion, it's healthy for children to do both, as long as they don't spend all day in front of a screen. So I'd say they are good in different ways.", 8: "I don't think it's a simple case of one being better than the other. Board games are brilliant for getting everyone round the same table, face to face, and young people learn to read people and accept defeat gracefully. Computer games, though, can be just as valuable. They reward problem solving and can connect friends who live far apart. The real problem isn't the screen itself; it's the balance. A teenager who only ever plays online misses out on the social side of sitting down with friends, and one who only plays board games misses out on a lot too. Ideally they'd do both, and parents should be involved in whatever they choose." },
      },
      {
        id: "board-games-puzzles-q7",
        part: 3,
        examiner: "How have online games changed the way people play together?",
        answers: { 6: "Online games have changed a lot. Now people can play with friends in different places. They can talk on the internet and play at the same time. Also, people can play with new friends from other countries. But some people play alone all day, and that is not so good.", 7: "Online games have made it much easier to play together, even when people live far away. You can jump into a game with friends in another city and talk to each other through a headset. That's a big change from my childhood, when you had to be in the same room. On the other hand, I think some people spend too much time online and forget about meeting in person. Still, the good side is that distance is no longer a barrier.", 8: "Hugely, I'd say. In the past you had to round up friends from your street and sit in the same room, whereas now you can play with people in other cities or even other countries, and talk to them in real time. That's opened up a whole new kind of shared experience, and for people who moved away from their hometown it's a real lifeline. It has a downside too. There's something special about playing face to face, with the snacks out and everyone laughing together. Online, that can feel a bit disembodied, and it's easy to lose track of time. So it's a mixed picture, but on balance I think the connection it allows is a good thing." },
      },
    ],
  },
  "drawing-painting-creativity": {
    title: "Drawing, painting and creativity",
    questions: [
      {
        id: "drawing-painting-creativity-q1",
        part: 1,
        examiner: "Do you like to draw or paint?",
        answers: { 6: "No, I am not very good at drawing. At school, I liked art class, but my pictures were not very nice. But sometimes I draw simple pictures with my little cousin, and we have fun.", 7: "I'm afraid I'm not much of an artist, but I do enjoy drawing now and then. I usually sketch simple things like plants or the view from my window, just to relax. I'm not very good at it, but that doesn't really matter to me.", 8: "I'm not remotely good at it, but I do enjoy it in a casual way. Every so often I'll grab a sketchbook and draw whatever's on the table, usually a plant or a coffee cup. The results are honestly awful, but the process is surprisingly calming. For me it's less about producing something impressive and more about switching off for half an hour." },
      },
      {
        id: "drawing-painting-creativity-q2",
        part: 1,
        examiner: "Where do people keep paintings or pictures at home?",
        answers: { 6: "People usually put pictures on the walls. They put family photos in the living room. Some people keep paintings in their bedroom. In my home, we have family photos on a table, and a big picture on the wall.", 7: "It varies, but most people hang pictures on the walls in the living room, where everyone can see them. Family photos often go on shelves or the stairs, and a lot of people keep a favourite painting above the sofa. In my flat, we've got a couple of framed prints in the hallway and photos scattered around the kitchen.", 8: "Most people hang them in the living room, because that's where guests see them and where the family spends the evening. Framed photos often end up on the stairs or a bookshelf, and plenty of homes have one big statement painting above the sofa. In my flat, we've got a few prints in the hallway and a pile of unframed photos in a drawer, so they're really waiting to be put up." },
      },
      {
        id: "drawing-painting-creativity-q3",
        part: 1,
        examiner: "What creative hobby would you like to try?",
        answers: { 6: "I would like to try photography. I can take photos of my city and my friends. Then I can put the photos on the internet. It is also easy, because I already have a phone with a camera.", 7: "I'd love to try pottery at some point. I've seen videos of people making bowls on a wheel, and it looks very relaxing, even if it's quite messy. There's a small studio near my house that runs weekend classes, so I might give it a go this year.", 8: "I've been drawn to pottery for a while now. There's something about shaping something with your hands that appeals to me, and apparently it's very calming once you get over the mess. I like the idea of coming home with a bowl that I made, even if it's lopsided. There's a little studio not far from me that runs evening classes, so I'm seriously tempted to sign up." },
      },
      {
        id: "drawing-painting-creativity-q4",
        part: 2,
        examiner: "Describe a creative activity you enjoy or would like to try. You should say: what the activity is; what you need for it; when you do it or would do it; and explain why it interests you.",
        answers: { 6: "I want to talk about making pottery. I would like to try it one day, but I do not have a chance now. To make pottery, you need clay, water and a special wheel. You also need a big room, because it is a little dirty. I want to try it at the weekend, when I have free time. First, I think I will go to a class, because it is difficult to learn alone. I am interested in this activity because it is different from my work. I sit in front of a computer all week, so it is nice to use my hands. Also, I can make a cup or a bowl for my family. I think I will feel very happy when I finish my first pot.", 7: "I'd like to talk about pottery, which I haven't actually tried yet, but I'm planning to. To make it, you need clay, water and a potter's wheel, plus a proper studio, because it's quite a messy hobby. I'd do it at a weekend class, probably one evening a week if I enjoy it. The reason it interests me is that my job is very digital. I sit in front of a screen all day, so the idea of shaping something with my hands, without any notifications, sounds wonderful. I also like the fact that you can't really rush it. If you try, the clay just collapses. I think I'd find that quite humbling and relaxing at the same time. I've watched a few videos online and it looks harder than it seems. Your hands get muddy, the wheel spins too fast, and the first few attempts usually end up as a lump. But that's part of the appeal. I think it would be good for me to have a hobby where the result doesn't have to be perfect.", 8: "I'd like to talk about pottery, which is something I've wanted to try for ages. As far as I know, you need clay, water, a potter's wheel and a fair amount of patience. Most people learn in a studio with a teacher, because it's surprisingly fiddly, and it makes a real mess, so you can't just do it at the kitchen table. I'd probably start with a weekend course and see how I get on. What appeals to me is the contrast with my day job. I spend most of my week typing away at a laptop, so the idea of working with my hands, getting a bit muddy and not looking at a screen for two hours is really refreshing. I also love that you can't take shortcuts with clay. If you push too hard, the whole thing collapses. That feels like a good lesson in slowing down. And at the end you've got something real, like a slightly wonky bowl, to take home. Plus it would be something to do away from my flat and my usual routine." },
      },
      {
        id: "drawing-painting-creativity-q5",
        part: 3,
        examiner: "Should children draw and paint more at school?",
        answers: { 6: "Yes, I think children should draw and paint more at school. Art is a good way for children to show their feelings. It also helps them to be creative and to think in new ways. In my country, schools do not have many art lessons. I think that is a pity.", 7: "I think so, yes. Art is a great way for children to express themselves, especially if they are not so good with words. Drawing also helps them to focus and to try new ideas without worrying about being wrong. It shouldn't replace other subjects, of course, but it deserves more time than it often gets. Many schools push it to the side when exams come, and I think that's a shame.", 8: "Definitely, though I don't think it has to be at the expense of other subjects. Drawing and painting give children a way to express things they can't always put into words, and they learn to experiment without the fear of getting it wrong. That's incredibly valuable at that age. I also think art teaches patience and attention to detail, which helps elsewhere too. The trouble is that art is often the first thing schools cut when budgets are tight or exams are looming. If anything, I'd argue it's exactly then that children need it most." },
      },
      {
        id: "drawing-painting-creativity-q6",
        part: 3,
        examiner: "Has technology made people more or less creative?",
        answers: { 6: "I think technology helps people to be more creative. Today, anyone can make a video or a song with a phone or a computer. This was very difficult before. But technology can also make people lazy, because they just watch other people's ideas and do not make their own.", 7: "Both, really. On one hand, technology makes it much easier for people to be creative. You can edit a video, record a song or design a poster with free tools on your phone. On the other hand, it's easy to spend hours just scrolling through what other people have made instead of making something yourself. So I think it depends on how you use it. It gives you the tools, but you still have to pick them up.", 8: "I think it's a mixed bag. On the one hand, the tools we have now are extraordinary. A teenager with a phone can record a song, edit a short film or design a poster, and none of that would have been possible for an amateur twenty years ago. That's widened who gets to be creative. But there's a catch. It's so easy to lose an evening to scrolling through other people's work that you never get round to making anything yourself. So technology removes the barriers, but it doesn't create the impulse. Whether people end up more or less creative depends entirely on what they do with it." },
      },
      {
        id: "drawing-painting-creativity-q7",
        part: 3,
        examiner: "Why should cities support local artists?",
        answers: { 6: "I think cities should support local artists because art makes a city beautiful. Many artists are poor, and they need money to buy paint and other things. Also, local art can show the culture of the city to visitors. So it is good for the city and good for the people.", 7: "I think cities should support local artists because art gives a place character. Without it, every city would look the same with the same shops and the same buildings. Local artists also bring people together through exhibitions, murals and street performances, and that helps create a sense of community. Plus, it's not just charity. Culture attracts visitors and supports local business, so everyone benefits. So it's really an investment, not just spending money.", 8: "For a whole range of reasons, really. First, local artists are what stop a city looking like everywhere else. If there's no funding for them, you're left with the same chain shops and bland buildings as every other town. They also make the place more interesting to live in. Murals, small galleries and street performances give people something to stumble upon, and they bring different communities together. There's an economic argument too, because a city with a lively cultural scene attracts visitors and supports cafes, bars and other businesses around it. So I'd see it as an investment rather than a handout. It's often the small things that make a city feel alive." },
      },
    ],
  },
  "gardening-growing-plants": {
    title: "Gardening and growing plants",
    questions: [
      {
        id: "gardening-growing-plants-q1",
        part: 1,
        examiner: "Do you have any plants at home?",
        answers: { 6: "Yes, I have two plants at home. One is a small green plant in my living room, and the other is a flower on my balcony. I water them twice a week. They make my home look nice.", 7: "Yes, I do. I've got a few plants on my windowsill and a bigger one in the living room, like a monstera. I'm not exactly an expert, but I water them once a week and they seem to be doing well. They make the flat feel much more alive, especially in winter.", 8: "Yes, quite a few actually, and I'm slightly proud of them. There's a monstera in the living room, a couple of herbs by the kitchen window and a little cactus that seems to survive anything I do to it. I'm by no means an expert gardener, but I've managed not to kill them so far, and they really cheer the place up." },
      },
      {
        id: "gardening-growing-plants-q2",
        part: 1,
        examiner: "Did you visit a garden when you were a child?",
        answers: { 6: "Yes, I visited the garden of my grandmother. She had a small garden with many flowers and some fruit trees. In summer, I went there with my family. I helped her to water the plants.", 7: "Yes, my grandfather had a small garden at the back of his house, and we used to spend a lot of time there when I was a child. He grew tomatoes and roses, and he taught me how to plant seeds. They're some of my favourite memories, actually.", 8: "Yes, my grandmother's garden was a big part of my childhood. There was a small vegetable patch at the back, a lemon tree and roses along the fence, and we'd spend whole summer afternoons out there. She'd let me water the plants, which I loved, and then we'd sit on the step with a cold drink. It wasn't a grand garden at all, but I can still picture it perfectly." },
      },
      {
        id: "gardening-growing-plants-q3",
        part: 1,
        examiner: "Would you like to grow your own vegetables?",
        answers: { 6: "Yes, I would like to grow vegetables. It is nice to eat food from my garden. I want to grow tomatoes and herbs. But my apartment only has a small balcony. Maybe I can grow them in pots there.", 7: "I'd like to try, yes. I already grow a bit of mint and basil on the balcony, and it's very satisfying to use them when I cook. Tomatoes or chillies would be the next step, I think. It's a bit tricky in an apartment, but even a few pots can give you something fresh.", 8: "I'd love to, and I've actually started in a small way. I grow mint, basil and a few chillies on my balcony, and using them in a meal is weirdly satisfying. The next goal is tomatoes, which might be ambitious in pots, but I'm willing to give it a go. There's something about eating something you've grown yourself. It just tastes better, and it's a nice counterbalance to buying everything in plastic." },
      },
      {
        id: "gardening-growing-plants-q4",
        part: 2,
        examiner: "Describe a plant or garden that you like. You should say: where it is; what it looks like; how it is cared for; and explain why you like it.",
        answers: { 6: "I want to talk about the garden of my grandmother. It is in the countryside, near her house. The garden is not very big, but it is very beautiful. There are many flowers and a few fruit trees. In summer, there are red and yellow flowers everywhere. My grandmother takes care of the garden every day. She waters the plants in the morning and cuts the grass. I like this garden because it is quiet and fresh. I have happy memories there from my childhood. When I visit my grandmother, I always go to the garden first. Sometimes I help her, and we drink tea together outside. In the evening, we sit there and talk about our week.", 7: "I'd like to talk about a small botanical garden near my university. It's tucked away behind the main road, so not many people know about it. Inside, there are narrow paths, a little pond and rows of flowers and herbs with labels on them. It looks a bit wild, actually, but that's what makes it charming. There's a small team of gardeners who look after it, and they let volunteers help at the weekend. I like it because it's peaceful and quiet, especially in the morning. I used to go there to study when I was stressed, and the smell of the plants always helped me relax. It feels like a secret place in the middle of the city. There's also a tiny cafe at the entrance that sells tea and cake, which is a nice bonus. If I'm honest, that's half the reason I go. It's not the kind of place tourists visit, which is exactly why I like it.", 8: "I'd like to talk about a community garden in the middle of my city. It's tucked away behind a row of houses, and you'd easily walk past it without noticing. Inside, there are raised beds full of vegetables, a herb section, some apple trees and a tiny greenhouse. It looks a bit chaotic, with the plants spilling over the edges, but that's part of its charm. It's run by local volunteers, mostly retired people and a few students, who take turns watering and weeding, and they also run weekend workshops for children. I like it because it's a genuinely peaceful spot in a noisy part of town. I often walk through on my way to work, and seeing what's growing always lifts my mood. It's the kind of place that makes a big city feel like a small village. There's a little shed at the back that someone painted bright blue, and it always makes me smile. What I appreciate most is the social side. People chat over the beds, share their harvest and swap advice, so it's become a little hub for the neighbourhood." },
      },
      {
        id: "gardening-growing-plants-q5",
        part: 3,
        examiner: "Should cities have more gardens and green roofs?",
        answers: { 6: "Yes, I think cities should have more gardens and green roofs. Plants make the air cleaner, and they make the city more beautiful. Also, green roofs keep buildings cool in summer and warm in winter. So it is good for the environment. But it is expensive, so maybe the government can help.", 7: "I'd say yes. In a crowded city, green roofs and small gardens are a clever use of space because they don't need extra land. They help with the heat in summer, absorb rainwater and give people somewhere pleasant to sit. There's also a mental health benefit. Even a small community garden can bring neighbours together and make a street feel friendlier. The cost is an issue, of course, but I think it pays off over time.", 8: "Yes, without a doubt. In a dense city, space is the most precious thing, so green roofs make a lot of sense. They cool buildings in the summer, soak up heavy rain and give insects somewhere to live. On top of that, they're nice to look at, which matters more than people think when you're surrounded by concrete. Community gardens have a social benefit too. I've seen neighbours who'd never spoken to each other suddenly chatting at a shared vegetable patch. The only catch is cost and maintenance, so the city needs to help with both. Even so, I'd say it's one of the best investments a city can make." },
      },
      {
        id: "gardening-growing-plants-q6",
        part: 3,
        examiner: "Is growing food at home a good idea for families today?",
        answers: { 6: "I think it is a good idea. When families grow food at home, the children can learn where food comes from. The vegetables are also fresh and healthy. But many people do not have a garden, because they live in apartments. They can grow small things, like herbs, in pots on the balcony.", 7: "I think it can be a very good idea. Children learn where food comes from, and home-grown vegetables are fresh and healthy. It's also a nice activity the family can do together, and it teaches patience. Of course, not everyone has a garden, especially in cities, but even growing herbs in pots on a windowsill is a good start. Even a few pots on a balcony can teach children something.", 8: "It can be, yes, though it depends on the family's circumstances. For children, growing their own food is a brilliant way to understand where things come from and what it takes to produce a meal. They're also much more likely to eat vegetables they've grown themselves, which is a nice bonus. It's a good shared activity too, and it teaches patience. The obvious barrier is space. Plenty of families live in flats with no garden at all, and I don't think anyone should feel guilty about buying carrots. But even a few pots of herbs on a balcony can get the same lessons across. So on the whole I'd say it's a good idea, just not essential." },
      },
      {
        id: "gardening-growing-plants-q7",
        part: 3,
        examiner: "Why do people feel better after time in a garden?",
        answers: { 6: "I think people feel better because gardens are quiet and green. In a garden, there are trees, flowers and birds, so people can forget their busy life for a while. Also, they can do something with their hands, like planting. This is good for the mind. So after some time in a garden, people feel calm and happy.", 7: "There are a few reasons, I think. Gardens are quiet and full of green, which is a nice change from screens and traffic. Being outside in the fresh air also helps people slow down and breathe properly. For some people, doing something with their hands, like planting or watering, feels very satisfying. It's a simple activity with a visible result, and I think that's very calming. So yeah, it's a combination of fresh air, quiet and gentle activity.", 8: "I think there's a combination of things going on. First, a garden is a bit of a sensory escape. You've got fresh air, birdsong and greenery, which is a welcome contrast to screens and traffic. That alone helps people slow down. Then there's the physical side. Even gentle tasks like weeding or watering get you moving and using your hands, and you get lost in it, which is almost meditative. There's also something calming about contributing to something that grows. You put in a bit of effort and a few weeks later there's a result you can see. On top of that, gardens are often social spaces, so you chat to people without any pressure." },
      },
    ],
  },
  "collecting-collections": {
    title: "Collecting and collections",
    questions: [
      {
        id: "collecting-collections-q1",
        part: 1,
        examiner: "Did you collect anything when you were young?",
        answers: { 6: "Yes, I collected small toy cars when I was a child. I had about twenty of them. I kept them on a shelf in my room, and I liked to look at them every day.", 7: "Yes, I collected key rings from the places we went on holiday. Every summer I'd pick one from a gift shop and hang it on a board in my room. I had quite a collection by the time I was a teenager, and it was really a record of where we'd been.", 8: "Yes, stamps, of all things. My grandfather got me started, and I'd spend whole afternoons sorting through little envelopes looking for anything unusual. I had an album and everything. I've no idea where it is now, but I loved it at the time. It felt like having a tiny museum of the world in my bedroom." },
      },
      {
        id: "collecting-collections-q2",
        part: 1,
        examiner: "Do you find it hard to throw old things away?",
        answers: { 6: "Yes, a little. I have many old things in my room, like old books and T-shirts. I think they are special because they have memories, so I do not want to throw them away. But my room is very small.", 7: "Yes, I'm a bit guilty of that. I keep boxes of old notes, concert tickets and clothes that I haven't worn for years, mostly because they remind me of something. I know I should be more ruthless, but it's surprisingly hard to part with things that have a story behind them.", 8: "Terribly, yes. I'm one of those people with boxes of old tickets and birthday cards that I can't bring myself to bin. I tell myself I'll use them one day, but honestly it's about the memories attached to them. I've tried to be more ruthless recently, because my flat is only so big, but some things I just can't let go of." },
      },
      {
        id: "collecting-collections-q3",
        part: 1,
        examiner: "What is one object you keep because it is special?",
        answers: { 6: "I keep my grandfather's old watch. My father gave it to me when I finished school. It is old, but it always shows the correct time. When I look at it, I think about my grandfather.", 7: "I keep my grandfather's old camera, which is a film camera from the seventies. It doesn't really work properly any more, but I can't throw it away. He used to take photos of the whole family with it, and holding it reminds me of him. It's not worth much, but it's special to me.", 8: "There's a slightly battered leather notebook that I keep on my desk. It belonged to my dad, and he used it to jot down recipes and little notes while he was learning to cook. He passed it on to me years later. It's not a valuable object in any real sense, but it's full of his handwriting, and I find that incredibly comforting. I'd grab it before most things if the flat caught fire." },
      },
      {
        id: "collecting-collections-q4",
        part: 2,
        examiner: "Describe a collection or set of things that someone keeps. You should say: what is in it; who keeps it; how it started; and explain why it is special.",
        answers: { 6: "I want to talk about a collection of postcards. My uncle keeps this collection in his house. He has about two hundred postcards from many countries. In the collection, there are pictures of cities, beaches and old buildings. Sometimes people write a message on the back. My uncle started this collection when he was young. His parents sent him a postcard from their holiday, and he liked it very much. Then his friends started to send him more. I think his collection is special because every postcard is a small story about a place. One day, I think he will give it to his children. He keeps them in a big book, and he often shows them to visitors.", 7: "I'd like to talk about a collection of vinyl records that my oldest friend keeps in his living room. He's got around two hundred of them, mostly old jazz and rock albums, arranged on a wooden shelf he built himself. He started collecting about ten years ago, when he found a box of records in his parents' garage and got hooked. He still goes to second-hand shops every weekend looking for something rare. I think it's special because he knows the story behind almost every record. When you visit, he'll pull one out and tell you when he got it and what he was doing then. For him it's not just music, it's a kind of diary. He says the hunt is half the fun. Some of the records are scratched, but he plays them anyway. When he puts one on, everyone goes quiet for a minute. It's become a bit of a ritual for our group.", 8: "I'd like to talk about a collection of vinyl records that my friend Tom keeps. He's got about two hundred of them, arranged on a long wooden shelf along one wall of his living room, mostly jazz and classic rock, with a few weird ones thrown in. He started collecting around ten years ago, when his uncle passed away and left him a handful of old records. He bought a cheap turntable just to play them, and that was it, he was hooked. Now he's a regular at second-hand shops and record fairs. I think the collection is special because every record has a story attached to it. If you ask him about any one of them, he'll tell you exactly where he found it, what he paid, and what was going on in his life at the time. So it's not just a pile of plastic. I've started looking for records myself, partly because of him, though my collection is tiny by comparison. In a way it's a physical diary of the last ten years, and I love that about it." },
      },
      {
        id: "collecting-collections-q5",
        part: 3,
        examiner: "Why do fewer young people collect things today?",
        answers: { 6: "Some young people still collect things, but I think it is fewer today. Many of them use their phones for music, photos and games, so they do not need to buy things. Also, their rooms are small, and they spend their money on other things, like travel or clothes. So there is less space and less money for collections.", 7: "I think there are a few reasons. First, so much of what we used to collect is now digital. Nobody buys CDs when they can stream everything, and photos just live on your phone. Second, young people move around a lot, so having big collections is not practical in a small flat. And third, money is tight. In many places, it's hard enough paying rent without spending spare cash on things to display. So I think the habit isn't dead, it's just changed.", 8: "I think the habit has shifted rather than disappeared. A lot of what people used to collect has gone digital. Nobody needs a shelf of CDs when they can stream everything, and photos live on a phone rather than in an album. Young people move between flats and cities much more often now, and nobody wants to pack up boxes of trinkets every time they move. But I don't think collecting itself is dead. Put anything into an app with a progress bar, like watching every film by a director or finding all the flavours of something, and people will happily spend hours on it. The urge is still there, just in a different form." },
      },
      {
        id: "collecting-collections-q6",
        part: 3,
        examiner: "Should museums keep old objects for the public?",
        answers: { 6: "Yes, I think museums should keep old objects. These objects are part of our history, and they teach us about the past. Many old things are also very beautiful or very important. If nobody keeps them, we will lose them. But museums need money to do this, so the government should help them.", 7: "Yes, I think they should. Museums preserve things that would otherwise get lost or be sold to private collectors, and they make them available to everyone, including children. That's how people learn about their own history. Of course, museums have to be selective, because they can't keep everything, but important objects should be looked after for the public. It's also about trust. I'd rather an old object was in a museum than in someone's basement.", 8: "I think they absolutely should. Museums are one of the few places where ordinary people can see objects that might otherwise be locked away in private collections or simply thrown out. They're a link to the past, and once something's gone it doesn't come back. There's also an educational argument. A child standing in front of a real object from a hundred years ago learns something no textbook can give them. That said, museums can't keep everything, so they do need to be selective and focus on what genuinely matters. What I'd like to see is more of them working with local communities, so people feel these collections belong to them, rather than being some dusty thing decided by experts." },
      },
      {
        id: "collecting-collections-q7",
        part: 3,
        examiner: "What makes an old object valuable?",
        answers: { 6: "Old objects can be valuable for different reasons. Some are rare, or very old, so people pay a lot of money for them. But I think value is not only about money. Many old things are important to a family because they have memories. My grandfather's watch is not expensive, but it is very valuable to me.", 7: "It depends on who you ask, really. For collectors, value usually comes down to rarity, age and condition. Something from a famous person or a limited run can be worth a fortune. But for a family, an old object can be priceless simply because it belonged to someone they loved, even if it's worth nothing on the market. So I think value has two sides: what people will pay, and what it means to someone.", 8: "That's a tricky one, because there are two very different kinds of value. On the market, it comes down to rarity, condition and provenance. Who owned it, where it's been, how few of them exist. A scratched old chair might be worth a fortune if it was made by the right person. But there's also sentimental value, which is completely separate. A cheap watch that belonged to your grandfather can mean more than a painting, even though the painting is worth more on paper. I think most people underestimate how much history an object carries. Sometimes the scratches and dents are the most interesting part, and no auction price can capture that." },
      },
    ],
  },
  "ai-robots-future": {
    title: "AI, robots and the future",
    questions: [
      {
        id: "ai-robots-future-q1",
        part: 1,
        examiner: "Have you seen a real robot?",
        answers: { 6: "Yes, I saw a robot at a technology exhibition in my city. It was small, and it could walk and pick up things from the floor. I took a photo of it. It was very interesting for me.", 7: "Yes, I saw a robot in a hotel once, although it was more of a delivery machine than a humanoid robot. It brought towels up to the room and said hello at the door. I also saw a robot vacuum in a shopping mall, cleaning the floor. Nothing very futuristic, but still quite fun to watch.", 8: "Yes, a few, but nothing out of a sci-fi film. There was a delivery robot at a hotel that brought up towels, and a robot vacuum in a shopping centre that cleaned the floor all day. More impressive, my cousin works at a factory with robotic arms that weld car parts. Watching them move is weirdly hypnotic. None of them looked like a person, though, which I think is still a long way off." },
      },
      {
        id: "ai-robots-future-q2",
        part: 1,
        examiner: "Do you use any AI tools?",
        answers: { 6: "Yes, I use some AI tools on my phone. I use a translation app for English, and voice typing because it is faster. They are useful, but sometimes they make mistakes, so I check the result.", 7: "I do, quite a lot actually. I use an AI assistant to help me write emails and tidy up my notes, and a photo editing app that can remove things from pictures. I'm always a bit careful, though, because they can get things wrong without warning.", 8: "Yes, probably more than I'd like to admit. I use an AI assistant for drafting emails and tidying up notes, and one of those photo apps that deletes people from the background. Recently I've been using one to summarise long documents at work, which saves me a good hour a week. That said, I never trust it blindly. It's confident even when it's wrong, so I always double-check anything that matters." },
      },
      {
        id: "ai-robots-future-q3",
        part: 1,
        examiner: "What job do you think robots will do first?",
        answers: { 6: "I think robots will do boring and dangerous jobs first. They can work in factories and put things in boxes. They can also clean streets at night. People do not want these jobs, so robots are good for them.", 7: "I think they'll take over jobs that are repetitive and predictable, like factory work, packing orders or cleaning offices at night. Delivery might be next, because companies are already testing small robots. The jobs that need judgement, like dealing with people or solving unusual problems, will probably stay with humans for longer.", 8: "Probably jobs that are repetitive and don't need much human judgement. Warehouse work, packing orders or stocking shelves at night. These are already partly automated and companies will jump at the chance to do more. The jobs that will hold out longer are the ones that need empathy or improvisation, things like nurses, teachers or electricians. So it's less about a robot doing one job first and more about a slow spread across anything predictable." },
      },
      {
        id: "ai-robots-future-q4",
        part: 2,
        examiner: "Describe a machine or robot that would be useful in your life. You should say: what it would do; where it would work; how it would help you; and explain why you want it.",
        answers: { 6: "I want to talk about a robot that can clean the house. It would work in my apartment. It would clean the floor and the windows. Also, it could wash the dishes after dinner. This robot would be very useful for me because I am busy during the week. I work and study every day. When I come home, I am very tired, so I do not want to clean. With this robot, I can use my free time to relax. I think it is a great idea, and I would like to buy one in the future. It would also be small, so it can go under the bed and the sofa.", 7: "I'd like to talk about a robot that could help with housework. I picture something about the size of a small table that would move around the flat and do the boring jobs, like vacuuming, doing the washing up and sorting the laundry into piles. It would work mostly at night, when I'm asleep, so I wouldn't hear it. The main way it would help me is time. On weekdays I'm out for nearly twelve hours, so by the time I get home I'm too tired to clean, and things pile up. If a machine handled that, I could spend my evenings on things I actually enjoy, or just rest. Also, it would keep the place tidy without me having to think about it. I don't mind cooking or tidying a bit, but things like laundry and dishes feel endless. It's not a luxury, I just think it would make my week much calmer.", 8: "I'd like to talk about a robot that could handle the dull bits of running a home. I'm imagining something roughly the size of a dining table that moves around on wheels, with a few arms for picking things up. It would work in my flat, though ideally it would also handle the balcony. Its job would be the tedious stuff: vacuuming, doing the dishes, sorting laundry and taking the rubbish down. It would probably run mostly at night while I'm asleep, so I wouldn't be tripping over it. The way it would help me is simple, really. I leave for work at eight and I'm lucky to be home before eight in the evening, so by then I've got no energy for chores. They just pile up and stress me out. By Friday the sink is usually overflowing. If a machine took care of them, my evenings would be my own again. I'd still do the cooking, because I enjoy it, but the rest I'd happily hand over. And honestly, it would just make the flat nicer to come back to." },
      },
      {
        id: "ai-robots-future-q5",
        part: 3,
        examiner: "Will AI take many jobs in the next ten years?",
        answers: { 6: "I think AI will change many jobs, but I do not think it will take all of them. AI can write simple emails and answer questions on the phone. But I think people still need human workers for many things, because AI cannot understand people's feelings. So some jobs will change, but new jobs will come too.", 7: "I think it will take over parts of many jobs rather than the jobs themselves. A lot of office tasks, like writing routine emails or sorting data, can already be done by AI, and that will spread. Some jobs will definitely disappear. But I think we'll also see new roles that don't exist today, just like we did with the internet. The hardest part will be helping people retrain quickly enough. So I'm more worried about the speed of change than the change itself.", 8: "I think it will change a huge number of jobs, though whether it takes them entirely is another question. Tasks like drafting routine reports or sorting data can already be done by AI, and companies are keen to cut costs. Certain jobs will almost certainly disappear. On the other hand, I think most roles will be reshaped rather than replaced. A lawyer, for instance, will probably use AI for the research and then spend their time on the tricky judgements. That's a big change, but it's not the same as unemployment. The real challenge is speed. If the change happens over ten years, people can adapt. If it happens over two, that's a problem for governments and employers, not just individuals." },
      },
      {
        id: "ai-robots-future-q6",
        part: 3,
        examiner: "Should people trust advice from AI?",
        answers: { 6: "I think people should not trust AI advice completely. AI is very useful, and it can give a quick answer. But sometimes it is wrong, and it does not know the person. For important things, like health or money, people should ask a real person, for example a doctor. So AI is good for small things, but for big things we must be careful.", 7: "I'd say people should treat AI advice as a starting point, not the final word. It's great for quick, low-stakes questions, like how to fix something or what to cook. But it can be very confident while being completely wrong. For anything important, like health, money or legal matters, I'd always check with a real expert before acting on it. And people should be honest about what it is, which is a prediction, not an opinion from someone who knows you.", 8: "I'd say trust it cautiously. AI is incredibly useful for quick, low-stakes things, like explaining a concept or suggesting a recipe, and I think it's important people don't dismiss it out of fear. The problem is that it sounds equally confident whether it's right or completely wrong. So for anything that really matters, health, money, legal issues, I'd treat its output as a first draft and check it with a person who actually knows the subject. And people need to remember it doesn't know them. It can give generic advice that sounds personal, but it has no idea about your circumstances. So use it as a tool, keep a critical eye, and never hand over responsibility." },
      },
      {
        id: "ai-robots-future-q7",
        part: 3,
        examiner: "How should schools teach students to use AI?",
        answers: { 6: "I think schools should teach students to use AI carefully. They can explain what AI is and how it works. Students can learn to use it in the right way, for example to check grammar, not to do their homework for them. Teachers should also talk about the mistakes AI can make. I think it is better to teach AI than to ban it.", 7: "I think schools should treat AI like any other tool. First, students need to understand how it works and where it goes wrong, because a lot of them use it without questioning it. Then they should learn when it's appropriate, for example using it to plan an essay but not to write the essay itself. It would also help if teachers showed them how to check its answers. Banning it is just not realistic any more.", 8: "I think the worst thing schools could do is ban it, because students are using it anyway, just not very well. What they need is proper teaching. That means explaining how they work and where they go wrong, so students don't treat every answer as gospel. Then it's about learning when it's appropriate to use them. Using AI to brainstorm or check grammar is perfectly sensible; asking it to write your essay is not. There's also a skill in checking its answers against a real source. So I'd like to see it woven into lessons rather than pushed off to one computer class. Teachers need training for that too, otherwise they can't stay ahead of the students." },
      },
    ],
  },
  "online-safety-privacy": {
    title: "Online safety and privacy",
    questions: [
      {
        id: "online-safety-privacy-q1",
        part: 1,
        examiner: "How do you remember your passwords?",
        answers: { 6: "It is hard because I have too many passwords. I used to write them in a small book, which is not safe. Now I use a password app on my phone. I only need one strong password for that.", 7: "I used to just reuse the same few passwords, which I know is terrible. A couple of years ago I started using a password manager, so now I only have to remember one strong password and the app does the rest. It also warns me when a password has been leaked, which is quite reassuring.", 8: "I use a password manager, and honestly I couldn't tell you half of my passwords any more. It generates long random ones and stores them in a vault, so I only need to remember one really strong passphrase. It's a bit annoying when I need to log in on a new device, but it beats the old system of reusing the same password everywhere. The only one I've memorised is the one for the vault itself." },
      },
      {
        id: "online-safety-privacy-q2",
        part: 1,
        examiner: "Do you worry about your personal data online?",
        answers: { 6: "Yes, a little. Sometimes I get strange calls from numbers I do not know. So I try to be careful. I do not put my real address on websites, and I check my privacy settings.", 7: "I do, to be honest. It's hard not to when you hear about data breaches all the time. I try to be careful about which apps I give my details to, and I've turned off a lot of notifications and tracking settings. I'm not paranoid, but I do think we hand over far more information than we realise.", 8: "Yes, more than I used to, anyway. Every few months you hear about some company losing millions of records, and it makes you realise how little control you have. I've become quite careful about which apps I give my details to. I wouldn't say I'm paranoid, but I'm definitely more sceptical than I was five years ago. The convenience is genuinely appealing, which is exactly why you have to be careful." },
      },
      {
        id: "online-safety-privacy-q3",
        part: 1,
        examiner: "Do people in your country get scam messages?",
        answers: { 6: "Yes, it is very common in my country. Many people get scam messages on their phone. Someone says they are from the bank and asks for your password. My grandmother got one last month, but she did not believe it.", 7: "Yes, very often. A lot of people get text messages saying they've won a prize or that their bank account has a problem, and the message asks you to click a link. I get them every couple of weeks. Older people can still be caught out, so families often remind each other to be careful.", 8: "Yes, constantly, and it's become very sophisticated. The common ones are texts claiming to be from your bank, or messages about a parcel that's being held. They're designed to make you click a link before you've had time to think. The worrying thing is that the scammers sound more official than they used to, and older relatives are often the most vulnerable. My family reminds my grandmother to ring us whenever she gets something odd." },
      },
      {
        id: "online-safety-privacy-q4",
        part: 2,
        examiner: "Describe a time you or someone you know avoided an online problem. You should say: what the problem was; how you noticed it; what you did; and explain what you learned.",
        answers: { 6: "I want to talk about a message my mother got last year. She received a message on her phone. It said it was from her bank. The message said her account was closed, and she needed to click a link. But the number was new, and the bank did not use that number before. So my mother did not click the link. She called the bank and asked them. The bank said it was not from them, and it was a scam. We were very happy. My mother learned to always call the bank first, and I learned that too. My father was also happy, because he was worried about her. Now she tells all her friends about it.", 7: "I'd like to talk about a scam message my friend almost fell for. She got a text saying her bank account had been frozen and she had to verify her details through a link. She was about to click it, but she noticed the message used her old surname and the link looked strange. So she didn't click anything. She rang the number on the back of her card, and the bank confirmed it was a scam. It gave us both a good reminder to stop and check before clicking anything. She was quite shaken afterwards, because she's usually careful. What struck me was how official the message looked. It even had the bank's logo. I think the lesson is that these things can fool anyone if they catch you at a busy moment. Honestly, I'd probably have clicked it myself. She's since put a note by her phone reminding her to slow down.", 8: "I'd like to talk about a time my dad avoided a scam. He got a text, apparently from his bank, saying that a large payment had been flagged and he needed to confirm his identity through a link. It looked very convincing, with the bank's logo and everything. What made him suspicious was that the message used a slightly different name for him and the link address looked odd. So instead of clicking, he rang the number on the back of his card and spoke to someone at the bank. They told him there was no such payment and that the message was a scam. He was obviously relieved. He said his heart was racing for a while afterwards, but mostly he was just glad he'd stopped to think. What he learned, and what he passed on to the rest of us, was to never click a link in a message like that. If something worries you, phone the company directly. He also reported the message, which I thought was a good move. Now he warns the rest of the family whenever a strange text arrives." },
      },
      {
        id: "online-safety-privacy-q5",
        part: 3,
        examiner: "Whose job is it to teach people about online safety?",
        answers: { 6: "I think it is everyone's job. Parents should teach their children about online safety. Schools can also teach students, for example in computer classes. The government and the companies can make rules, and they can put information on TV and the internet. But I think parents and schools are the most important, because children learn from them first.", 7: "I think it has to be a joint effort. Parents are the first line, obviously, because children learn from them. Schools should also cover it properly, not just once a year but as part of normal lessons. Technology companies have a responsibility too, because they design the apps and know the risks better than anyone. And the government can help with public campaigns, especially for older people who aren't online much. So everyone has a part to play.", 8: "I think it's everyone's job, but with different parts to play. Parents are the first line of defence, because children pick up habits at home and need someone to talk to when something feels off. Schools should cover it properly as well, not just one assembly a year, but woven into lessons. Then there's companies. They design the apps, they profit from the engagement, so they should be making the safe option the default one rather than burying it in settings. Governments can set rules and run campaigns. So it's not any single group. The problem is that everyone assumes someone else is taking care of it, and that's usually when people fall through the cracks." },
      },
      {
        id: "online-safety-privacy-q6",
        part: 3,
        examiner: "Should governments make strict rules for big technology companies?",
        answers: { 6: "I think yes, governments should make some rules. Big technology companies are very strong, and they know a lot about us. Sometimes they take our personal data and sell it. Also, some news on social media is not true. So the government should make rules to protect people. But the rules should not be too strict, because companies need space to make new things.", 7: "Yes, I think so. These companies are enormous, and they collect so much data that individual users have no real power to protect themselves. Clear rules about data and unfair practices make sense. The tricky part is getting the balance right, because overly strict rules could scare off investment and slow down new ideas. I'd rather have strict rules on privacy and safety than on innovation. It's not about punishing success, it's about making the rules of the game clear.", 8: "Yes, though I'd pick my battles. These companies are effectively as powerful as some countries, and an individual user has no real way to negotiate with them about their data. So clear, strict rules on privacy, advertising to children and the spread of harmful content make sense. The problem is that regulation moves slowly while technology moves fast, so governments need to be careful not to write rules that solve yesterday's problem. And there's a risk of just punishing success. I'd rather they focused on transparency and safety and left room for competition. What frustrates me is that the debate is often framed as rules or no rules, when really it should be about sensible rules." },
      },
      {
        id: "online-safety-privacy-q7",
        part: 3,
        examiner: "How will people protect their privacy in the future?",
        answers: { 6: "I think people will use better technology to protect their privacy. For example, they will use strong apps for messages, and maybe they will use fake names on some websites. I also think people will be more careful about what they share on social media. Governments will make new laws too, so I hope our data will be safer in the future.", 7: "That's hard to say, because the threats will change too. I think people will rely more on tools, like encrypted messaging and services that track and block their data. Some people might use separate identities for different parts of their online lives. There'll probably be more laws as well, because consumers are getting fed up with how much data is taken from them. So it'll be a mix of technology and regulation, not just individuals being careful.", 8: "I think it'll be a mix of technology, regulation and a change in attitude. On the technology side, I'd expect encryption to become standard for everything, not just messaging, and more services to block trackers automatically instead of making you dig through settings. Laws will have to catch up too, because consumers are increasingly fed up with how much data gets quietly collected, and governments feel the pressure. The real shift, though, will be people's expectations. Right now a lot of us accept the trade-off because it's easy. As people get burned by breaches and scams, I think they'll start treating privacy like they treat food safety, as something they're entitled to. That's when the real change comes." },
      },
    ],
  },
  "video-games-online-play": {
    title: "Video games and online play",
    questions: [
      {
        id: "video-games-online-play-q1",
        part: 1,
        examiner: "Do you play video games?",
        answers: { 6: "Yes, I play video games sometimes on my phone. I like racing games and football games. I usually play in the evening after work, because it is a good way to relax. But I do not play for many hours.", 7: "Yes, though not as much as I used to. These days I mostly play a football game on my console with my flatmate, or a simple puzzle game on my phone on the bus. I don't have the patience for long story games any more. It's more of a way to wind down for half an hour.", 8: "I do, but only casually these days. I've got a console that mostly gathers dust until a friend comes over, and then we'll play a football game or something silly. On my phone I'll do a puzzle or a strategy game on the commute, but I try not to get hooked on anything that demands hours every evening. Now it's more of an occasional treat than a habit." },
      },
      {
        id: "video-games-online-play-q2",
        part: 1,
        examiner: "Do you prefer to play games alone or with other people?",
        answers: { 6: "I prefer to play alone, because I can stop at any time. But sometimes it is nice to play with friends, because we can talk and laugh. On the weekend I sometimes play with my brother.", 7: "It depends on my mood, really. I like playing alone because I can go at my own pace and don't have to wait for anyone. But some of my best evenings have been playing with friends, shouting at the screen and laughing together. So I'd say alone for everyday, with friends for a treat.", 8: "It really depends on my mood. After a long day I like playing alone, because you can go at your own pace. But nothing beats a night with a few friends in the same room, all shouting at the screen. That's a completely different kind of fun, and it's the social side that makes games memorable. So alone during the week, and with other people when I get the chance at weekends." },
      },
      {
        id: "video-games-online-play-q3",
        part: 1,
        examiner: "How much time do young people spend on games?",
        answers: { 6: "Young people spend a lot of time on games. Many of my friends play for three or four hours every day. I think this is a problem sometimes, because they do not sleep enough. But some play just for fun.", 7: "Quite a lot, from what I see. A lot of young people play for two or three hours a day, and more at the weekend. Some have it as their main hobby, like my cousin who plays with a team every evening. That can squeeze out sleep and study, though it depends a lot on the person.", 8: "Honestly, quite a lot. Many teenagers and people in their twenties play for two or three hours a day, and at weekends that can easily double. That's not automatically a problem, since it's a way of socialising and winding down. It only becomes an issue when it eats into sleep, study or seeing people face to face. Parents and teachers worry, but the answer is helping young people manage their time." },
      },
      {
        id: "video-games-online-play-q4",
        part: 2,
        examiner: "Describe a video game or phone game that you enjoy. You should say: what the game is; when you started playing it; how you play it; and explain why you like it.",
        answers: { 6: "I want to talk about a game called Tetris. I started to play it when I was a child, on my father's phone. It is a very simple game. You have small blocks with different shapes, and they fall from the top of the screen. You must move them and turn them, so they fit together. When you make a full line, it disappears, and you get points. The game becomes faster and faster, so it is harder later. I like this game because it is easy but exciting. I can play it for five minutes on the bus, or for an hour at home. Also, it makes me think quickly. I have played it for many years, and I still enjoy it.", 7: "I'd like to talk about a phone game called Wordscapes, which is basically a word puzzle. I started playing it about two years ago, when a friend had it on her phone and I got curious. The idea is that you get a set of letters and have to make as many words as you can from them to fill in a crossword. It's very simple, but it gets surprisingly hard. I usually play it on the bus or while I'm waiting for something, and I've got a streak going for quite a while now. I enjoy it because it's relaxing but it keeps my brain working. I also like that you can pick it up for two minutes and put it down again. It doesn't demand a lot of time or attention, which is exactly what I want from a phone game. Some levels are really tricky, and I have to put my phone down and come back to it later.", 8: "I'd like to talk about a game called Stardew Valley, which I've been playing on and off for about three years. The idea is that you inherit a run-down farm and slowly bring it back to life, growing crops, looking after animals and getting to know the people in the nearby town. I first heard about it from a friend who said it was the most relaxing game she'd ever played, and she was right. It looks simple, with pixel graphics, but there's a lot underneath. There's no rush, no pressure to win. You just do what you feel like each day. I usually play for an hour or so in the evening after work, and it's become my way of winding down. What I like most is how absorbing it is. You look up and an hour has gone by, but in a good way. It's the opposite of the stressful, competitive games I used to play, and I find it genuinely calming. I've even recommended it to a few friends, and they've all got hooked too. It's the kind of game I can play when I'm tired and still enjoy it." },
      },
      {
        id: "video-games-online-play-q5",
        part: 3,
        examiner: "Do video games cause problems for young people?",
        answers: { 6: "Yes, sometimes. Some young people play too much, so they do not sleep enough or study enough. They also do not go outside. And some games have violence. But I think games are not always bad, because many of them are fun and help people relax. I think the problem is the time people spend on them.", 7: "They can do, yes, but I think it depends on the person and the game. For some young people, long hours in front of a screen can lead to poor sleep, less exercise and falling behind at school. Some games also have loot boxes or spending systems that are designed to be addictive. But I'd be careful about blaming games as a whole. Most young people play in moderation and enjoy it. The real problem is when it replaces everything else, and that's usually a sign of something else going on.", 8: "They can, but I think the way we talk about it is a bit unbalanced. For some young people, yes, hours in front of a screen can mean poor sleep, less exercise and falling behind at school. Some games are deliberately designed to keep you hooked, with daily rewards and loot boxes, and that's a legitimate concern. But most young people play in moderation and get a lot out of it. It's social, it teaches problem solving, and it's fun. The real red flag is when it takes over everything else, and even then, that's often a symptom of something else going on. So rather than blaming the games, I'd look at the person playing them and help with the real issue." },
      },
      {
        id: "video-games-online-play-q6",
        part: 3,
        examiner: "Are competitive video games real sports?",
        answers: { 6: "I think some people say no, because sports are physical, and video games are just sitting in front of a screen. But I think competitive games can be a sport, because players need skill, quick thinking and a lot of practice. They also play in teams and in big competitions. So maybe it is a new kind of sport.", 7: "I can see both sides. If you define sport as physical activity, then no, it isn't. But competitive gaming involves training, teamwork, strategy and a huge amount of skill, and it's played in front of huge audiences for big prizes. That looks a lot like sport to me. So I'd call it something in between, like chess, which is also competitive but not really athletic. Whether it belongs in the Olympics is another question.", 8: "I can see both sides, to be honest. If you define sport strictly as physical exertion, then obviously it doesn't tick that box. But competitive gaming is a lot closer to sport than people assume. Professional players train for hours a day, they work as a team, they study tactics and they perform under enormous pressure in front of huge audiences. The skills are different, but the discipline and the stakes are very similar. I'd probably call it a competitive activity rather than a sport, like chess. Whether it belongs in the Olympics is another matter, because then you do get into whether playing games is healthy. But I don't think it deserves to be dismissed as just sitting around." },
      },
      {
        id: "video-games-online-play-q7",
        part: 3,
        examiner: "Can games help children learn at school?",
        answers: { 6: "Yes, I think games can help children learn. For example, many games teach English words or numbers, and children do not feel bored. Also, when children play together, they learn to work in a team. Some games also teach them to think and to solve problems. But I think games should not replace the teacher. The teacher is still important.", 7: "Yes, they can, if they're used in the right way. Games make practice feel less like work, which is great for things like spelling, maths or vocabulary. Some games also teach problem solving and teamwork. The key is that the game has to serve the lesson, not the other way round. A boring game played once a term doesn't do much. But used regularly, I think they're a really useful tool, as long as the teacher is still guiding things.", 8: "Yes, I think they can, as long as they're used with a purpose. Games turn practice into something enjoyable, which is exactly what things like vocabulary or times tables need. A child who's having fun will happily repeat the same task thirty times without realising it. Some games also build problem-solving and teamwork, and a well-made educational game can adapt to the child's level. The catch is that it only works if the game genuinely serves the lesson. I've seen teachers use games just to fill the last ten minutes of a Friday afternoon, and that's fine for morale, but it doesn't teach much. Used properly, with the teacher guiding things, they're a genuinely useful tool." },
      },
    ],
  },
  "smart-homes-machines": {
    title: "Smart homes and machines at home",
    questions: [
      {
        id: "smart-homes-machines-q1",
        part: 1,
        examiner: "Do you use any smart devices at home?",
        answers: { 6: "Yes, I have a small smart speaker in my living room. I use it to play music and to ask about the weather. It is easy to use, but these devices are expensive, so I only have one.", 7: "Only a couple, really. I've got a smart speaker in the kitchen that I use for music and timers, and a smart plug for a lamp in my bedroom. I can't quite bring myself to go further than that. I like the convenience, but I'm not that keen on having lots of things listening to me.", 8: "Not many, but a few. I've got a smart speaker in the kitchen that handles timers, music and shopping lists, and a couple of smart plugs so I can switch lights on from my phone. That's about as far as I've gone. I like the convenience, but I've held back from the cameras and doorbells. I'm not sure I want my home recording everything. Convenience is great, but it has a cost." },
      },
      {
        id: "smart-homes-machines-q2",
        part: 1,
        examiner: "Which machine at home do you use most?",
        answers: { 6: "I think I use my washing machine most. It runs two or three times a week and saves a lot of time. I do not need to wash clothes by hand, and I would not know what to do without it.", 7: "Probably the vacuum cleaner, which is a bit boring but true. I've got a robot vacuum that runs every morning while I'm getting ready, so it's working even when I'm not thinking about it. Apart from that, the kettle gets a lot of use, but I don't think that counts as a machine in the same way.", 8: "Probably my washing machine. I use it three or four times a week, and it just quietly gets on with a job I'd really hate doing by hand. I've got a robot vacuum as well, which runs every morning while I'm having breakfast, and it's surprisingly good at keeping the dust down. But if we're talking about hours of use, the fridge probably wins. It's the one machine that never gets a break." },
      },
      {
        id: "smart-homes-machines-q3",
        part: 1,
        examiner: "What would you like a smart home to do for you?",
        answers: { 6: "I would like a smart home to clean the floor when I am at work. I also want it to turn off the lights when I leave, because I often forget. These things would make my life easier.", 7: "I'd like it to handle the boring routine things without me having to think. For example, it could adjust the heating when nobody's home and turn everything off when I leave, so I'm not wasting energy. I'd also love it to notice when something's running low and add it to the shopping list. Nothing too sci-fi, just the little things.", 8: "I'd want it to handle the boring routine things so I don't have to think about them. For instance, it could adjust the heating when the flat is empty, turn everything off when I leave, and remind me when something's running low in the kitchen. What I don't want is a house that's constantly trying to chat to me. Useful, not needy." },
      },
      {
        id: "smart-homes-machines-q4",
        part: 2,
        examiner: "Describe a machine at home that is useful to you. You should say: what it is; how often you use it; what it does; and explain why it is useful.",
        answers: { 6: "I want to talk about my dishwasher. It is in the kitchen, next to the sink. I use it every day, usually in the evening after dinner. It washes the plates, cups and all the dirty things from the meal. I only need to put the dishes inside, and then it works by itself. It is very useful for me because I live in a small apartment with my family, and we make many dirty dishes every day. When I come home from work, I am tired, so I do not want to wash dishes by hand. The dishwasher saves me a lot of time, and the plates are very clean. I can use this time to rest or to help my children with their homework.", 7: "I'd like to talk about my washing machine, which I rely on a lot. It's a fairly ordinary front-loader that sits in the bathroom, and I use it three or four times a week, usually on a Sunday when I'm sorting out the week ahead. It washes my clothes, of course, but it also has quick cycles for sports clothes and a wool setting that I use more than I expected. I find it really useful because I work long hours and don't have time to hand-wash anything, let alone iron everything. If it broke, my week would fall apart. It also means I can buy fewer clothes, because I can wash things quickly and wear them again. It's not a particularly modern machine, but it's reliable, and I know exactly how long each cycle takes. When it finally gives up, I'll happily pay for a repair rather than replace it.", 8: "I'd like to talk about my washing machine, which is probably the appliance I'd miss most. It's a fairly ordinary front-loading machine that fits in a cupboard in the bathroom. I use it three or four times a week, usually on a Sunday evening when I'm getting everything ready for the week. The main thing it does is obvious, it washes clothes, but it has a quick setting for sports clothes and a delicate cycle for jumpers that I probably use more than I should. I find it so useful because of the time it gives back. I work long hours, so the idea of hand-washing shirts is completely unrealistic. When it broke down last winter, I had to go to a laundrette for two weeks, which took up a whole evening each time. That's when I realised how much I'd been taking it for granted. Two weeks of carrying laundry down the road in the rain was enough to make me appreciate it. It also means I can own fewer clothes, because I can wash things quickly and wear them again." },
      },
      {
        id: "smart-homes-machines-q5",
        part: 3,
        examiner: "Is a smart home safe and private?",
        answers: { 6: "I think a smart home is useful, but it is not always very safe. Many smart devices use the internet, so someone with a computer can maybe see inside your house. A smart camera can be a problem if the password is weak. Also, companies collect our information. So we must be careful.", 7: "Not automatically, no. The more devices you have connected to the internet, the more chances there are for something to go wrong. Cameras and microphones are the obvious worry, but even a smart plug can be hacked if the software is weak. Companies also collect a lot of data about when you're home and what you do. Done properly, with strong passwords and software updates, it can be reasonably safe, but I think most people don't think about it enough.", 8: "Not automatically, no. It depends entirely on how seriously you take it. The more things you connect to the internet, the more doors there are for someone to try. Cameras and microphones are the obvious concern, but even a smart plug or a doorbell can be exploited if the software is poor. And there's the data side. Companies can learn an enormous amount about your routine, when you're out, when you sleep. Done properly, with strong passwords, regular updates and devices from companies that take security seriously, it can be reasonably safe. But I think a lot of people plug these things in and never think about it again. So it's safe only if the user is careful." },
      },
      {
        id: "smart-homes-machines-q6",
        part: 3,
        examiner: "Do machines at home save people time?",
        answers: { 6: "Yes, I think machines at home save a lot of time. For example, a washing machine can wash clothes in one hour, but by hand it takes a long time. A dishwasher can clean all the dishes after dinner. So machines are very helpful, and people can use their free time for their family.", 7: "Yes, they definitely do, but it's not always as simple as that. A washing machine or dishwasher clearly saves hours a week compared with doing it by hand. But some people spend that saved time on other chores, or just on their phones. I also think we sometimes buy more machines than we need, which means more time spent looking after them. On balance, though, they're a huge help, especially for people who work long hours or have children.", 8: "Yes, I think they do, but with a caveat. The fridge, the washing machine, the vacuum cleaner, these have freed up an enormous amount of time, particularly for women, who used to spend whole days on housework. That's a real liberation, and I think we forget how recent it is. But I don't think the saved time always goes to leisure. Often it just gets filled with more chores, or with work, or with staring at a phone. And some gadgets add work rather than remove it. If you have to maintain, update and troubleshoot something, it can end up costing you time. On balance, though, I'd much rather have the machines than not, especially for the really tedious stuff." },
      },
      {
        id: "smart-homes-machines-q7",
        part: 3,
        examiner: "Why do some people wait before they buy new devices?",
        answers: { 6: "I think some people wait because new devices are expensive. When a new phone comes out, the price is very high, and after some months it is cheaper. Also, new devices sometimes have problems. It is better to wait and see if the device works well. Some people also read the reviews, and they want to be sure before they spend their money.", 7: "There are a few reasons. The obvious one is price, because new gadgets are always expensive at first and drop after a few months. Some people also want to wait to see if there are any problems, especially with first-generation devices. And others simply don't see the need. If their phone still works fine, why upgrade? I think after the pandemic, more people are just being careful with money in general.", 8: "Mainly because the first batch of any new device is the riskiest. Prices are at their highest, and you're effectively paying to be a tester. If there's a software bug, you'll be the one finding out. Waiting six months often means a lower price and a few fixes already in place. There's also the question of whether you actually need it. Many people have perfectly good phones, and the new one is only marginally better. After the pandemic, people have become more careful with money and less impressed by the latest shiny thing. And then there's just the hassle of setting up a new device and moving everything over, which is enough to make anyone wait another year." },
      },
    ],
  },
  "online-videos-creators": {
    title: "Online videos and creators",
    questions: [
      {
        id: "online-videos-creators-q1",
        part: 1,
        examiner: "What kind of videos do you watch online?",
        answers: { 6: "I mostly watch cooking videos and funny videos. After work I watch them on my phone for maybe one hour. I also watch some videos about football, because I like sports.", 7: "It varies, but I'd say I watch a lot of cooking videos and short funny clips. I usually watch them on my phone in the evening, and lately I've also been watching some videos about football tactics.", 8: "Honestly, my feed is a bit of a mix. I watch a lot of cooking videos, especially quick recipes, and the odd stand up comedy clip to unwind. Lately I've been getting into videos about football tactics as well, which is surprisingly addictive." },
      },
      {
        id: "online-videos-creators-q2",
        part: 1,
        examiner: "Would you like to make videos for other people?",
        answers: { 6: "No, I do not think so. I am a shy person and I do not like to show my face on camera. Maybe I can make videos only for my friends and my family.", 7: "Not really, to be honest. I'm not very comfortable in front of a camera, so I'd probably find it quite stressful. That said, I might make short videos for my close friends one day.", 8: "To be honest, it's not something I've ever felt drawn to. I'm not especially camera confident, and the thought of putting myself out there for strangers honestly makes me cringe a bit. I can see the appeal, but I'd much rather be behind the camera." },
      },
      {
        id: "online-videos-creators-q3",
        part: 1,
        examiner: "Why are short videos so popular?",
        answers: { 6: "I think they are popular because they are very short. People can watch them when they take a bus or wait for a friend. Also, they are funny and easy to understand.", 7: "Mainly because they fit into a busy day. A lot of people only have a few minutes on the bus or in a queue, so a short clip is perfect. On top of that, the app keeps showing you something new, so it's easy to keep watching.", 8: "I think it comes down to how little they ask of you. A short clip fits into any spare moment, whether you're queuing for a coffee or on the bus, and the constant stream of new content means there's always another one tempting you to keep scrolling." },
      },
      {
        id: "online-videos-creators-q4",
        part: 2,
        examiner: "Describe an online video that you enjoyed. You should say: what it was about; where you saw it; who made it; and explain why you liked it.",
        answers: { 6: "I want to talk about a video about cooking pasta. I saw it on a video app last month. It was made by a young chef from Italy. In the video, he shows how to make simple pasta with tomato sauce at home. He cooks the pasta and makes the sauce in only fifteen minutes. He also tells some funny stories about his family. I watched it two times because the steps were very easy to follow. I liked this video because I am not good at cooking, and after I watched it, I made this pasta for my dinner. It was very delicious. Also, the video was not too long, so I did not get bored.", 7: "I'd like to talk about a cooking video I watched a few weeks ago. It was about making simple pasta at home. I saw it on a video app, and it was made by an Italian chef who has a popular channel. In the video, he shows how to make fresh pasta and a quick tomato sauce in about fifteen minutes. What I liked most was how relaxed and funny he was, and he explained each step clearly, so even a beginner could follow it. I actually tried the recipe the next day and it turned out well, which is rare for me. I enjoyed it because it was practical and not too long, so it gave me a new dish that I can cook on busy days. Now I make it almost every week when I come home late from work, and my flatmate has started asking for it too.", 8: "The video I'd like to talk about was a short cooking documentary about making fresh pasta at home. I came across it on a video app late one evening, and it was made by an Italian chef who runs a fairly well known food channel. Over about fifteen minutes, he walks through making the dough, rolling it out and putting together a really simple tomato sauce, all while joking about his grandmother's cooking. What really won me over was how unpretentious it was. There were no fancy gadgets, the ingredients were things I already had in the cupboard, and he made the whole process look achievable rather than intimidating. So I actually tried it the next day and it came out surprisingly well. I liked it because it was practical and calming at the same time, and it gave me a recipe I now make most weeks. It has become my go to dinner when I've had a long day and can't face anything complicated. In fact, I've probably watched it three or four times now." },
      },
      {
        id: "online-videos-creators-q5",
        part: 3,
        examiner: "How do online creators earn money?",
        answers: { 6: "They earn money from advertisements. When many people watch their videos, companies pay them. Also, some people buy things from their online shop. Some fans give them money too.", 7: "There are a few ways, I think. The main one is advertising, because companies pay creators to show adverts to their viewers. Many of them also get money from sponsors who ask them to promote a product. On top of that, some sell their own things or receive donations from fans.", 8: "It's quite varied these days. Advertising revenue is still the backbone for most, but a lot of creators make far more from brand deals and sponsorships. Then there's merchandise, fan subscriptions and affiliate links, so the most successful ones tend to spread their income across several sources rather than relying on one." },
      },
      {
        id: "online-videos-creators-q6",
        part: 3,
        examiner: "Should children be allowed to watch any online video?",
        answers: { 6: "No, I do not think so. Some videos are not good for children, because they have bad words or scary pictures. Parents should check the video first. Also, children should not watch videos for too many hours.", 7: "Definitely not, in my opinion. A lot of content online simply isn't suitable for young children, whether it's violent or just not useful for them. I think parents should check what their kids watch and set limits on screen time, rather than giving them free access.", 8: "I'd say a firm no. The internet is far too unfiltered to let children roam freely, and some of the content out there is either inappropriate or just mind numbing. Ideally, parents should curate what their kids watch and keep an eye on how long they spend doing it, rather than handing them a phone and hoping for the best." },
      },
      {
        id: "online-videos-creators-q7",
        part: 3,
        examiner: "Do people learn more from videos than from books?",
        answers: { 6: "I think it depends on the thing you want to learn. For cooking or fixing something, videos are better because you can see how to do it. But for history or stories, books are better. So I think both are useful.", 7: "It depends on what you're trying to learn, really. For practical things like cooking or repairing something, videos are much easier because you can actually see the steps. For subjects that need deep thinking, like history or literature, books are probably better. So I don't think one is always superior.", 8: "I don't think it's a straightforward answer, to be honest. For anything hands on, like cooking or fixing a bike, a video is worth a thousand words because you can watch the process unfold. But when it comes to depth and nuance, books still have the edge, since they force you to slow down and think. So it depends very much on what you're trying to learn." },
      },
    ],
  },
  "books-writers-stories": {
    title: "Books, writers and stories",
    questions: [
      {
        id: "books-writers-stories-q1",
        part: 1,
        examiner: "What kind of stories did you like as a child?",
        answers: { 6: "When I was a child, I liked fairy stories. My mother read them to me before I went to bed. I liked stories with animals and brave children.", 7: "As a child, I loved adventure stories, the kind where children go on a journey and solve a mystery. My parents used to read them to me at bedtime, and I remember always wanting just one more chapter.", 8: "I was completely hooked on adventure stories as a kid, the sort where a group of children stumble into a mystery and have to work it out. My mum used to read them to me before bed, and I'd always beg for just one more chapter." },
      },
      {
        id: "books-writers-stories-q2",
        part: 1,
        examiner: "Is there a writer from your country you like?",
        answers: { 6: "Yes. I like a writer from my country. He writes short stories about family life. His stories are simple and funny, and they feel very real.", 7: "Yes, there's one writer I really like from my country. He writes short stories about ordinary family life, and he has a very warm, humorous style. His stories feel very true to life.", 8: "There is, actually. He's a short story writer who focuses on ordinary family life, and his style is wonderfully warm and observant. I like him because his characters feel like people you might actually meet, and he can make a very simple everyday scene quietly funny." },
      },
      {
        id: "books-writers-stories-q3",
        part: 1,
        examiner: "Do you like looking around book shops?",
        answers: { 6: "Yes, I do. I like to go to book shops at the weekend. I look at the new books and sometimes I buy one. It is very quiet and nice there.", 7: "I do, yes. I find it quite relaxing to wander around a book shop on a Saturday afternoon. I like browsing the shelves and reading the first page of a few books before deciding which one to buy.", 8: "I absolutely love it. There's something almost therapeutic about wandering around a book shop with no particular goal, picking up random books and reading the first page. I often go in just to browse and come out with something completely unexpected." },
      },
      {
        id: "books-writers-stories-q4",
        part: 2,
        examiner: "Describe a book or story that you enjoyed. You should say: what it was about; who told it or wrote it; what happened in it; and explain why you liked it.",
        answers: { 6: "I want to talk about a book I read last year. It is a story about a boy who lives in a small village. The writer is from my country. In the story, the boy finds an old map and looks for a treasure. He meets some friends and they have many problems on the way. Some people try to stop them, and they get lost in the forest for one night. I liked this book because it was exciting. I read it very fast, only in three days. Also, the story was about friendship, and I like this idea. It made me remember my friends from school. I think young people will like it too.", 7: "I'd like to talk about a novel I read last year. It's about a boy from a small village who finds an old map and sets out to look for treasure. It was written by a writer from my country, and it's one of his shorter books. In the story, he meets a few friends on the road and they face several problems before they find anything. At one point they get lost in a forest, and another group tries to take the map from them. What I enjoyed about it is the way it mixes adventure with the theme of friendship. It was easy to read but not shallow, and I finished it in three days, which is fast for me. It also reminded me of my own school friends, so it felt quite personal. I would definitely read it again on a holiday.", 8: "I'd like to talk about a novel I read last year, a story about a teenage boy from a small village who stumbles on an old map and decides to go looking for hidden treasure. It was written by a novelist from my country, and it's one of the few books I've read in one sitting. Along the way he picks up a couple of friends and they run into a string of setbacks, from getting lost in a forest to a group of strangers who clearly want the map for themselves. What I loved most was how it weaves the adventure together with a quiet thread about friendship and loyalty. It reads easily, but it lingers with you. It even reminded me of my own school days, so it hit quite close to home. I've since lent it to two friends, and both of them finished it in a weekend. For me it's the kind of book that makes you remember why you used to love reading as a kid." },
      },
      {
        id: "books-writers-stories-q5",
        part: 3,
        examiner: "Are books always better than films?",
        answers: { 6: "No, I do not think so. Sometimes films are better, because they are fast and have music and pictures. But books give more details. So I think it depends on the story.", 7: "Not always, I think. Books usually give you more detail and you can imagine things in your own way, which is a real strength. On the other hand, some films take a story and make it even more exciting. So it really depends on the book and the film.", 8: "Hardly ever in an absolute sense, really. A good book gives you interior detail and room to imagine things for yourself, which film can't easily replicate. That said, a great film can elevate a story with music, pacing and visuals in a way that novels simply can't. I can think of plenty of adaptations that were actually better than the source, so it's not a clear cut thing." },
      },
      {
        id: "books-writers-stories-q6",
        part: 3,
        examiner: "Do people read fewer books because of the internet?",
        answers: { 6: "Maybe yes. Today people use their phones a lot, and they watch videos or read short messages on the internet. So they have less time to read a book. But some people still read books on their phones.", 7: "I think there is some truth in that. People spend a lot of time on their phones now, scrolling through short posts and videos, so a long book can feel like a big commitment. Still, I wouldn't say reading is dying, because ebooks and audiobooks have made it easier for many people.", 8: "To some extent, yes, though I'd be careful about the word fewer. The internet has definitely made it harder to sit down with a long book, because our attention is constantly being pulled towards short posts and videos. But at the same time, ebooks and audiobooks have brought plenty of people back into reading, so I'd say the way people read has changed more than the amount." },
      },
      {
        id: "books-writers-stories-q7",
        part: 3,
        examiner: "Why do people write stories about their own lives?",
        answers: { 6: "I think people write about their own lives because they want to remember the past. Also, it helps them to understand their feelings. Some people want to share their experience with other people.", 7: "There are a few reasons, I suppose. Some people want to record their memories before they forget them, and writing helps them make sense of what happened. Others hope that their experience might help someone else who is going through the same thing.", 8: "I think it's partly a way of making sense of things. Writing about your own life forces you to look at events from a distance and notice patterns you'd otherwise miss. Then there's the memory side, because we forget so much, and a lot of people want to preserve their experiences for themselves and for their families." },
      },
    ],
  },
  "weddings-family-ceremonies": {
    title: "Weddings and family ceremonies",
    questions: [
      {
        id: "weddings-family-ceremonies-q1",
        part: 1,
        examiner: "What happens at a wedding in your country?",
        answers: { 6: "In my country, a wedding is usually a big party. The family and friends come together. There is a lot of food and music. The bride and the groom wear beautiful clothes, and people give them small gifts.", 7: "A wedding in my country is usually quite a big event. The couple hold a ceremony with their families, then there's a large meal with music and dancing. Guests give gifts or money, and the bride and groom usually wear traditional clothes at some point during the day.", 8: "They tend to be big, lively occasions. The day usually starts with a formal ceremony for the close family, followed by a huge reception with a feast, music and dancing. Guests bring envelopes of money rather than gifts, and the couple often change into traditional outfits partway through." },
      },
      {
        id: "weddings-family-ceremonies-q2",
        part: 1,
        examiner: "Do you enjoy family parties?",
        answers: { 6: "Yes, I like family parties. All my family comes to one house, and we eat many good things. I can talk with my cousins and my grandparents. It is a happy time.", 7: "Yes, I do, although they can be a bit loud. I enjoy seeing relatives I don't get to meet often, and the food is always great. It's nice to spend an evening with everyone together.", 8: "On the whole, yes, though I'll admit they can be rather exhausting. I love catching up with relatives I hardly see, and the food is always fantastic, but I'm the first to admit I'm ready for a quiet evening by the end of it." },
      },
      {
        id: "weddings-family-ceremonies-q3",
        part: 1,
        examiner: "What is a special day for people in your area?",
        answers: { 6: "The New Year is a very special day here. People clean their house and visit their family. We eat special food and give lucky money to children.", 7: "New Year is the biggest one, I'd say. People clean their homes, visit relatives and cook special dishes, and children usually get lucky money. The streets are decorated and there is a real sense of celebration.", 8: "New Year is undoubtedly the big one. The whole city seems to slow down for it, with families getting together, slightly excessive amounts of food being cooked and children receiving red envelopes of lucky money. I think the lead up to it is almost as special as the day itself." },
      },
      {
        id: "weddings-family-ceremonies-q4",
        part: 2,
        examiner: "Describe a family ceremony or celebration that you went to. You should say: what the ceremony was for; when it happened; what people did; and explain how you felt during it.",
        answers: { 6: "I want to talk about my cousin's wedding last year. I went there with my parents and my brother. It was in the summer. Many guests came to the party. We ate a lot of food, and we listened to music. The bride and the groom gave thanks to the older people in the family. I also helped my aunt to put flowers on the tables in the morning. I felt very happy, because I could see my whole family together. Some relatives I had not met for many years came too. Also, I felt a little tired after the party, because we danced for a long time. It is a good memory for me.", 7: "I'd like to talk about my cousin's wedding, which I went to last summer. It was a celebration for the couple and their families. We started with a small ceremony in the morning, and then there was a big dinner with music in the evening. Everyone gave gifts and the older relatives gave short speeches. I helped my aunt set up the tables in the afternoon, so I saw how much work went into it. I felt really happy to see the whole family together, especially the relatives I hadn't met for years. By the end of the night I was exhausted from dancing, but it was a lovely occasion that I still remember fondly. I think everyone there felt the same.", 8: "I'd like to talk about my cousin's wedding last summer. The ceremony itself was a small, emotional affair in the morning, and then the evening turned into a big reception with a long dinner and music. There were speeches from the older relatives, people gave money-filled envelopes, and everyone made a point of visiting each table. I'd spent the afternoon helping my aunt arrange flowers and set up the tables, so I had a real sense of how much effort the family had put in. I felt genuinely warm seeing people from all corners of the family in one room, some of whom I hadn't seen in years. It was also quite tiring in a good way, since we danced until very late. All in all, it was one of those rare days that sticks with you for years." },
      },
      {
        id: "weddings-family-ceremonies-q5",
        part: 3,
        examiner: "Should families spend a lot of money on weddings?",
        answers: { 6: "I do not think so. A wedding is important, but it is not good to spend too much money. The couple can use this money for their new house or for their life. A simple wedding is fine.", 7: "In my view, no. Of course a wedding is a special day, but spending a huge amount on one party can put a lot of pressure on the family. I think a modest celebration is more sensible, and the money could go towards the couple's future.", 8: "I'm not convinced they should, to be honest. A wedding is a lovely occasion, but spending a fortune on a single day often means starting married life in debt, and I think that's a poor trade. A more modest celebration with the people who matter most would strike me as far more sensible." },
      },
      {
        id: "weddings-family-ceremonies-q6",
        part: 3,
        examiner: "Why do some young people want shorter, simpler ceremonies?",
        answers: { 6: "I think young people are very busy, so they do not want a long ceremony. Also, a big wedding costs a lot of money. They want a small party with only close family and friends.", 7: "I think it's mainly about money and time. A big ceremony is expensive and takes months to plan, and a lot of young people would rather save for a home or a trip. Many of them also prefer something more relaxed and personal.", 8: "I think it's a mix of practical and personal reasons. Weddings are expensive and planning one can take over your life for months, so many young couples would rather put that money towards a house or just start married life without debt. There's also a shift in taste, with people wanting something more relaxed and personal rather than a huge event for people they barely know." },
      },
      {
        id: "weddings-family-ceremonies-q7",
        part: 3,
        examiner: "How can visitors join local festivals politely?",
        answers: { 6: "Visitors can join by learning a few words of the local language. They should ask before they take photos of people. Also, they should respect the local rules and dress well.", 7: "I think the key is respect. Visitors should learn a little about the festival before they go, ask permission before taking photos and dress appropriately. Watching and joining in with a good attitude is usually very welcome.", 8: "I'd say the golden rule is respect. It's worth learning a bit about what the festival is about before you turn up, dressing appropriately and asking before taking photos of people. If you show a genuine interest and follow the cues of the locals, people are almost always delighted to have you involved." },
      },
    ],
  },
  "handicrafts-traditional-skills": {
    title: "Handicrafts and traditional skills",
    questions: [
      {
        id: "handicrafts-traditional-skills-q1",
        part: 1,
        examiner: "Are there traditional crafts in your area?",
        answers: { 6: "Yes, there are. In my area, some old people make baskets from bamboo. Also, some families make hats. They sell them in the local market.", 7: "Yes, there are a few. In my area, some families still make woven baskets from bamboo, and there are workshops that make traditional hats. You often see them in the local market or at the weekend craft fair.", 8: "There are, though they're not as widespread as they used to be. A few families still weave bamboo baskets by hand and there's a small cluster of workshops making traditional hats. They tend to sell at the local market and the occasional craft fair." },
      },
      {
        id: "handicrafts-traditional-skills-q2",
        part: 1,
        examiner: "Do young people still learn traditional skills?",
        answers: { 6: "Not many young people learn these skills today. They are busy with school and work. Also, these jobs do not give a lot of money. So mostly old people do them.", 7: "Not as many as before, I'm afraid. Most young people are focused on school or office jobs, and these crafts don't usually pay very well. Still, a small number are interested, especially those who want to run small craft businesses online.", 8: "Far fewer than in the past, sadly. Most young people are understandably drawn towards office jobs, and traditional crafts rarely pay enough to live on. That said, there's a small revival among people who see the value in it and want to sell handmade goods online, so the skills aren't dying out completely." },
      },
      {
        id: "handicrafts-traditional-skills-q3",
        part: 1,
        examiner: "Do people in your country buy handmade products?",
        answers: { 6: "Yes, some people buy them. They buy hats or baskets for their home. Also, visitors like to buy them as gifts. But many people buy cheap things from factories.", 7: "Some do, yes. Handmade items like baskets, scarves and hats are popular as gifts, especially with visitors, and there's a growing interest in supporting local makers. However, most people still buy cheaper mass-produced goods for everyday use.", 8: "It's a bit of a split picture. Handmade goods sell reasonably well as gifts, especially to visitors, and there's a growing appetite for supporting local makers. That said, the majority still go for cheaper factory made goods for everyday use, so the market is fairly niche." },
      },
      {
        id: "handicrafts-traditional-skills-q4",
        part: 2,
        examiner: "Describe a traditional skill or craft from your country. You should say: what it is; what people make with it; who learns it today; and explain why it is important.",
        answers: { 6: "I want to talk about making hats from leaves. It is an old skill in my country. People use leaves and bamboo to make hats for the sun and the rain. In the past, many families made them, but today mostly old women learn and make them. Some young people learn it from their grandmothers too. The work is slow, because every hat is made by hand. This skill is important because it shows our culture. Also, visitors like to buy these hats, so it helps people to get some money. In my village there is one old woman who still sells them at the market.", 7: "I'd like to talk about making traditional hats from palm leaves. It's an old craft in my country, and people use leaves and bamboo to make light hats for sun and rain. In the past almost every village had someone who could do it, but today it's mainly older women who keep the skill, though a few young people learn it from their grandparents. Making one hat takes several hours, because the leaves have to be dried and shaped by hand. I think it's important because it's part of our identity, and it also brings a little money to families because visitors like to buy the hats. If nobody learns it, the skill will disappear in a few years.", 8: "I'd like to talk about the craft of making traditional palm leaf hats, which is still practised in some villages in my country. The maker uses dried leaves and a bamboo frame to create a light, surprisingly durable hat that protects you from both sun and rain. These days it's mostly older women who keep the skill alive, though a handful of younger people pick it up from their grandparents. It's painstaking work, and a single hat can take several hours of drying, shaping and stitching. I think it matters because it's a visible piece of our heritage, and it's also a small source of income, since visitors are keen to take one home as a souvenir. I'd hate to see it die out, so I always buy one when I travel to the countryside." },
      },
      {
        id: "handicrafts-traditional-skills-q5",
        part: 3,
        examiner: "How does tourism help traditional crafts?",
        answers: { 6: "Tourism helps because visitors buy the crafts. Then the makers get money. Also, visitors like to watch how people make things. So more people know about the old skills.", 7: "Tourism brings buyers, which is the main benefit. Visitors buy baskets, hats and other crafts as souvenirs, so makers can actually earn a living from their skills. It also encourages young people to see that these crafts have value.", 8: "It gives makers a real market, which is the most obvious benefit. Visitors buy baskets, hats and textiles as souvenirs, so the craft becomes a genuine source of income rather than a hobby. It also sparks curiosity among young people, who start to see the skills as something worth preserving." },
      },
      {
        id: "handicrafts-traditional-skills-q6",
        part: 3,
        examiner: "Can machines and new technology keep old crafts alive?",
        answers: { 6: "Maybe yes. Machines can make things faster, and people can sell them on the internet. But machines cannot make the same special thing by hand. I think technology can help a little.", 7: "In some ways, yes. Machines can speed up the boring parts of the work, and social media and online shops can help makers reach more customers. But I wouldn't want machines to replace the handmade part, because that's what makes the craft special.", 8: "I think technology can support crafts, as long as it doesn't swallow them. Machines can handle repetitive tasks and online platforms can open up a global market for makers. But once the handwork disappears, you've lost the soul of the craft, so the balance matters." },
      },
      {
        id: "handicrafts-traditional-skills-q7",
        part: 3,
        examiner: "Should schools teach traditional skills?",
        answers: { 6: "Yes, I think so. Schools can teach children old crafts, like making hats or cooking special food. It is interesting, and children can learn about their culture. It is also a good break from normal lessons.", 7: "I'd say yes, at least as an optional subject. Traditional skills are part of our culture, and children can learn patience and creativity from them. It shouldn't replace important subjects, but a few hours each month could be really valuable.", 8: "I'd be all for it, as part of a broader mix. Traditional crafts teach patience, hand eye coordination and a real appreciation for how things are made, and they keep cultural knowledge from vanishing. I wouldn't want them to crowd out the core subjects, but a regular slot on the timetable would be a great thing." },
      },
    ],
  },
  "languages-local-culture": {
    title: "Languages and local culture",
    questions: [
      {
        id: "languages-local-culture-q1",
        part: 1,
        examiner: "What languages do people speak in your country?",
        answers: { 6: "Most people in my country speak Vietnamese. Some people also speak English, especially young people. In the mountains, some groups speak their own language at home.", 7: "The main language is Vietnamese, which almost everyone speaks. English is increasingly common among younger people, especially in cities, and in some rural areas there are also smaller ethnic languages spoken at home.", 8: "Vietnamese is the dominant language, naturally, but English has become very common among the younger generation, especially in cities. There are also quite a few minority languages spoken in the mountain regions, and a fair number of people will switch between a local dialect and standard Vietnamese depending on who they're talking to." },
      },
      {
        id: "languages-local-culture-q2",
        part: 1,
        examiner: "Why do people in your country learn English?",
        answers: { 6: "People learn English because it is useful for work. Many companies want workers with English. Also, young people learn it to travel and to use the internet.", 7: "For most people it's about work and study. Many jobs ask for English, and students need it for university or to study abroad. On top of that, a lot of content online is in English, so it's useful every day.", 8: "It's largely practical. English opens doors to better jobs and universities, and a surprising amount of online content is in English, so it's useful even if you never leave the country. For younger people there's also the travel and entertainment side, which makes it feel less like a chore." },
      },
      {
        id: "languages-local-culture-q3",
        part: 1,
        examiner: "Are there English words that people use every day?",
        answers: { 6: "Yes, there are many. Young people say words like okay, sorry and internet. Also, we use English words for some food and some technology.", 7: "Yes, quite a few. Words like okay, sorry, internet and email are used all the time, and young people often mix English into their speech when they talk about technology or fashion.", 8: "Definitely, though most people don't even notice it anymore. Words like okay, sorry and internet are just part of everyday speech now, and young people sprinkle English terms into conversations about tech or fashion without thinking twice." },
      },
      {
        id: "languages-local-culture-q4",
        part: 2,
        examiner: "Describe a language or a local dialect that you would like to learn. You should say: what it is; who speaks it; how you would learn it; and explain why you want to learn it.",
        answers: { 6: "I want to talk about the language of a small group in my country. My grandmother speaks it, but I cannot speak it well. I would like to learn it from her. I can ask her to teach me some words every week. Also, I can listen to old songs in this language. In the evening we can practise simple sentences together. I want to learn it because I want to talk with my grandmother and my older family. It is also part of my culture, and I do not want to forget it.", 7: "I'd like to talk about the local dialect that my grandmother speaks. It's used by older people in her village in the countryside, and it has some words that people in the city don't understand. I'd learn it by spending more time with her and asking her to teach me a few words each week, maybe recording her so I can practise later. I'd also try to use simple phrases when I call her on the phone. I want to learn it mainly because I'd like to have a proper conversation with my grandparents in their own words, and it's also a way of keeping a small part of our family culture alive. It would feel sad if it disappeared with their generation.", 8: "The language I'd really like to learn is the local dialect my grandmother speaks, which is mostly heard among older people in her village in the countryside. It has its own words and turns of phrase that people in the city simply wouldn't understand. My plan would be to spend more time with her and pick up a few phrases each visit, recording her stories so I can practise in between, and I'd try to use them whenever I call her. I want to learn it because I'd love to have a proper conversation with my grandparents in their own words, and honestly, it feels like a small way of keeping our family history alive. Languages like this fade quickly once the older generation is gone, and I'd rather not look back and wish I'd made the effort." },
      },
      {
        id: "languages-local-culture-q5",
        part: 3,
        examiner: "Are small languages disappearing?",
        answers: { 6: "Yes, I think so. Young people in small places learn the big language for school and work. Then they speak it with their children. So the small language is used less.", 7: "Yes, sadly, many of them are. Young people move to cities or learn the dominant language for school and work, and over time they use the smaller language less and less. Once a generation stops passing it on, it can disappear very quickly.", 8: "Yes, and at an alarming rate, really. When young people move to cities or need the dominant language for education and work, the smaller one gets pushed to the margins. Once parents stop using it at home, a language can lose its last speakers within a single generation, which is a huge loss." },
      },
      {
        id: "languages-local-culture-q6",
        part: 3,
        examiner: "Why do people learn the language of a place before they travel?",
        answers: { 6: "People learn it because it is easier to travel. They can ask for food or help. Also, local people are happy when visitors speak their language.", 7: "I think it makes the trip much easier, for a start. You can ask for directions or order food without pointing at things. Beyond that, locals tend to be warmer when you make an effort, so the whole experience feels richer.", 8: "It makes the whole experience smoother, for a start. Being able to ask for directions or order a meal without resorting to gestures saves a lot of stress. More importantly, people tend to respond warmly when you make an effort, so even a few phrases can open doors and give you a much more genuine insight into the place." },
      },
      {
        id: "languages-local-culture-q7",
        part: 3,
        examiner: "Should children learn a second language earlier at school?",
        answers: { 6: "Yes, I think children should learn it earlier. Small children can learn new words very fast. Also, it is good for their brain. They will have more time to practise.", 7: "I'd say yes. Young children pick up sounds and patterns remarkably quickly, so starting earlier seems to make the whole process easier. I don't think it should be too much pressure, but a light introduction from primary school would be beneficial.", 8: "I think there's a strong case for it. Young children absorb sounds and patterns almost effortlessly, which is something adults really struggle to replicate. It shouldn't be turned into a stressful drill, but a light, play based introduction at primary level would make learning a second language far more natural later on." },
      },
    ],
  },
  "time-planning-day": {
    title: "Time and planning your day",
    questions: [
      {
        id: "time-planning-day-q1",
        part: 1,
        examiner: "Do you plan your day or take things as they come?",
        answers: { 6: "I usually plan my day. In the morning, I write a small list of things to do. But sometimes the day does not go like my plan, and that is okay.", 7: "I'm somewhere in between, really. I like to have a rough list of what I need to do, but I don't plan every hour. I've learned that days rarely go exactly as planned, so a bit of flexibility helps.", 8: "I lean towards planning, though I'm not rigid about it. I like to jot down the main things I need to get done first thing in the morning, but I try not to schedule every hour, because life has a habit of throwing curveballs." },
      },
      {
        id: "time-planning-day-q2",
        part: 1,
        examiner: "What makes a day feel very busy?",
        answers: { 6: "A day feels busy when there are many things to do. For example, I have work, then I have to study, and also I must do the housework. When I have no time to eat or rest, the day feels very busy.", 7: "For me, it's when meetings and tasks pile up with no gaps between them. If I have back to back appointments and then something unexpected comes up, I barely get a chance to breathe, and the day is gone before I know it.", 8: "It's usually when things stack up with no breathing room. Back to back meetings, a pile of errands and a surprise problem thrown in can turn a normal day into a blur. By the evening I've barely stopped, and it feels like I've been busy all day without actually finishing much." },
      },
      {
        id: "time-planning-day-q3",
        part: 1,
        examiner: "Are you usually early or late for meetings?",
        answers: { 6: "I am usually early. I do not like to be late, because it is not polite. So I always leave home ten minutes before I need to go.", 7: "I'm almost always early, actually. I find being late stressful, and I'd rather sit and wait for a few minutes than burst in and apologise. I usually leave a bit of buffer time for traffic.", 8: "I'm chronically early, to be honest. Being late makes me uncomfortable, so I tend to leave with a generous buffer and end up sitting there checking my phone for ten minutes. I'd much rather be the person who waits than the person who apologises." },
      },
      {
        id: "time-planning-day-q4",
        part: 2,
        examiner: "Describe a day when you had a lot to do. You should say: when it was; what you had to do; how you managed your time; and explain how you felt at the end.",
        answers: { 6: "I want to talk about a busy day last month. It was a Monday. I had to go to work in the morning, and after work I had to go to the hospital with my mother. Also, I had to study for a test. In the morning, I wrote a list and did the most important things first. I asked my boss to finish work earlier. I also studied on the bus, because I had no time at home. At the end of the day, I was very tired, but I was happy because I did all my jobs. I slept early that night.", 7: "I'd like to talk about a Monday last month when everything happened at once. I had a full day at work, then I needed to take my mother to a hospital appointment, and I also had a test to study for that evening. I managed it by writing a list in the morning and doing the most urgent things first, and I asked my manager if I could leave an hour early. I also studied on the bus on the way to the hospital, which wasn't ideal but it helped. By the end of the day I was shattered, but I felt quite proud that I'd got through everything without letting anyone down. I remember going to bed much earlier than usual that night.", 8: "I remember a Monday last month that was genuinely relentless. I had a full day at work, an appointment to take my mother to in the afternoon, and a test to revise for that evening. I survived by making a quick list over breakfast and knocking out the most urgent tasks first, then asking my manager if I could leave an hour early. I even revised on the bus, which wasn't ideal, but it was the only window I had. By the end of the night I was completely worn out, but there was a quiet satisfaction in having got the lot done without dropping anything. If I hadn't worked out a rough order of priority in the morning, I'm sure something important would have slipped through the cracks." },
      },
      {
        id: "time-planning-day-q5",
        part: 3,
        examiner: "Is it better to plan everything or stay flexible?",
        answers: { 6: "I think it is better to have a plan, but not for everything. A plan helps us to remember what to do. But we also need to change the plan sometimes, because life is not always the same.", 7: "I think a balance is best. Having a plan helps you focus and avoid wasting time, especially when you're busy. On the other hand, if you plan every minute, any small surprise throws you off. So I'd say a loose plan with room to change is ideal.", 8: "I'd argue for something in the middle. A plan gives you direction and stops you drifting through the day, but if you overplan you leave no room for the unexpected, and life will always throw something at you. A rough outline with some slack in it strikes me as the most realistic approach." },
      },
      {
        id: "time-planning-day-q6",
        part: 3,
        examiner: "Do phones make people lose track of time?",
        answers: { 6: "Yes, I think so. When people look at their phone, they do not see the time. They say they will look for five minutes, but they look for one hour. Especially when they watch videos.", 7: "Definitely. It's so easy to pick up your phone just to check one message and then find yourself scrolling for half an hour. The apps are designed to keep you there, so time slips away much faster than people realise.", 8: "Absolutely. It's astonishing how easily five minutes turns into forty. The apps are deliberately designed to keep you hooked, and before you know it an hour has vanished. I've started setting a timer for myself because I simply can't trust my own sense of time once my phone is in my hand." },
      },
      {
        id: "time-planning-day-q7",
        part: 3,
        examiner: "Why do some people do their best work early in the morning?",
        answers: { 6: "I think in the morning the house is quiet, so people can focus. Also, they are not tired yet. Their mind is fresh. So it is easier to do difficult work.", 7: "I think it's because the morning is usually quieter and there are fewer distractions. People haven't started getting messages or dealing with problems yet, so they can focus on difficult tasks while their mind is fresh.", 8: "I'd say it's largely about the quiet. The house is still, nobody's messaging you yet, and your mind hasn't been cluttered by the day's small problems. That window of uninterrupted focus is precious, so it makes sense that people get their most demanding work done before the world wakes up." },
      },
    ],
  },
  "goals-dreams-luck": {
    title: "Goals, dreams and luck",
    questions: [
      {
        id: "goals-dreams-luck-q1",
        part: 1,
        examiner: "What is one goal you have this year?",
        answers: { 6: "This year, my goal is to pass the English test. I want to study English every day. Also, I want to do more exercise, maybe three times a week.", 7: "My main goal this year is to improve my English enough to pass the IELTS test. I've made a study plan and I try to practise a bit every day. I also want to exercise more regularly.", 8: "My biggest goal this year is to get my English up to the level I need for the IELTS test, so I've set myself a daily practice routine. Alongside that, I'd like to get fitter and actually stick to exercising three times a week, which is always easier said than done." },
      },
      {
        id: "goals-dreams-luck-q2",
        part: 1,
        examiner: "Is there something big you dream of doing one day?",
        answers: { 6: "Yes. I dream of travelling to many countries one day. I want to see Japan and some countries in Europe. Also, I want to have my own small business.", 7: "Yes, I'd love to travel around Japan and a few countries in Europe one day. I also dream of starting my own small business, maybe a cafe, so that's another big goal for the future.", 8: "I've always dreamed of spending a few months travelling, particularly in Japan and parts of Europe, just taking my time rather than rushing around. The other big dream is to run my own small business one day, ideally a little cafe, though that feels like a distant project for now." },
      },
      {
        id: "goals-dreams-luck-q3",
        part: 1,
        examiner: "Do you believe in luck?",
        answers: { 6: "I think luck is a small part of life. Sometimes good things happen by luck. But I think hard work is more important. So I believe in luck a little.", 7: "A little, I suppose. I think luck plays a part, like being in the right place at the right time, but hard work matters much more. I'd rather rely on effort than wait for luck.", 8: "I'd say luck exists, but it's a small slice of the pie. Being in the right place at the right time obviously helps, but I think you make a lot of your own luck through hard work and simply being prepared when opportunities come along." },
      },
      {
        id: "goals-dreams-luck-q4",
        part: 2,
        examiner: "Describe a goal that you reached and felt proud of. You should say: what the goal was; when you set it; what you did to reach it; and explain how you felt after you reached it.",
        answers: { 6: "I want to talk about passing my driving test. I set this goal two years ago, because I wanted to drive to work. At first, I was afraid of the road, so I practised with my father every weekend. I also watched videos about driving. Sometimes I made mistakes, but my father told me to try again. After three months, I passed the test. I felt very happy and proud. It showed me that I can do difficult things if I try. My parents took me out for dinner to celebrate.", 7: "I'd like to talk about passing my driving test, which I set as a goal about two years ago because I wanted to be more independent and stop relying on my parents for lifts. I was quite nervous at first, so I practised with my father almost every weekend and watched a few videos about driving. There were times when I wanted to give up after a bad lesson, but I kept going. It took three months of regular practice, and when I finally passed I felt genuinely proud. It was a nice reminder that difficult things become manageable with steady effort, and since then I've been much less afraid of trying new things.", 8: "I'd like to talk about passing my driving test, which was a goal I set about two years ago because I was tired of relying on buses and asking my parents for lifts. I'd been rather anxious behind the wheel at the start, so I practised with my dad every weekend and watched the odd tutorial online. There were a couple of moments when I genuinely thought about giving up, especially after failing a mock test, but I stuck with it. After three months of steady effort I passed first time, and the relief and pride were enormous. It was a useful reminder that most things come down to patience and persistence rather than natural talent, and it gave me a lot more confidence in myself." },
      },
      {
        id: "goals-dreams-luck-q5",
        part: 3,
        examiner: "Is success mostly about hard work or luck?",
        answers: { 6: "I think success is mostly about hard work. Luck can help sometimes, but it does not work every day. If people work hard and never give up, they can get success.", 7: "I'd say hard work matters more. Luck might open a door now and then, but you still have to be ready and willing to walk through it. In the long term, I think effort and persistence are what really count.", 8: "I'd lean heavily towards hard work, though I wouldn't ignore luck entirely. Luck can put an opportunity in your lap, but you still need the skill and discipline to make the most of it. Over the long run, the people who put in the hours tend to pull ahead, so effort matters far more." },
      },
      {
        id: "goals-dreams-luck-q6",
        part: 3,
        examiner: "Should people always follow a plan, or say yes to new chances?",
        answers: { 6: "I think people should follow their plan, but sometimes they can say yes to new chances. A new chance can be very good, and we can learn new things. But they should think carefully first.", 7: "I don't think anyone should follow a plan blindly. Having a direction is useful, but saying yes to an unexpected opportunity can lead somewhere better. It depends on the chance, really, but openness usually pays off.", 8: "Blindly sticking to a plan seems unwise, to be honest. Having a direction is useful, but some of the best things in life come from unexpected opportunities, and you won't know unless you take them. It's a judgement call, but I'd err on the side of saying yes now and then." },
      },
      {
        id: "goals-dreams-luck-q7",
        part: 3,
        examiner: "How can parents help children reach their goals?",
        answers: { 6: "Parents can help children by saying good words to them. They can also help children to make a small plan. And parents can join the things that their children like, like sports or music.", 7: "Parents can help by encouraging them and showing interest in what they want to do. They can also help children break a big goal into smaller steps, and give them support when things are difficult.", 8: "I think the most valuable thing is encouragement without pressure. Parents can take a genuine interest in what their child wants to achieve, help them break big goals into manageable steps and be there when things don't go to plan. Showing that effort matters more than instant results is probably the best lesson." },
      },
    ],
  },
  "volunteering-charity": {
    title: "Volunteering and charity",
    questions: [
      {
        id: "volunteering-charity-q1",
        part: 1,
        examiner: "Do people in your area volunteer?",
        answers: { 6: "Yes, some people volunteer in my area. Young people sometimes clean the park with their club. Also, some older people help children to study. But not many people have free time.", 7: "Yes, quite a few do. There are local groups that clean up the park or help at the community centre, and a lot of young people join through their school or club. Many people would like to do more, but work takes up most of their time.", 8: "There's a fair bit of it, actually. There are local groups that do park clean-ups and help out at the community centre, and plenty of young people get involved through school or clubs. A lot of people would like to give more time, but long working hours make it tricky." },
      },
      {
        id: "volunteering-charity-q2",
        part: 1,
        examiner: "Is it better to donate money or time?",
        answers: { 6: "I think both are good. Money can buy food and things for poor people. But time is also important, because people need someone to talk and help. So I think people should do what they can.", 7: "I think both have their place. Money can get supplies quickly and help organisations reach more people, but time can be much more personal and rewarding. It depends on what you can offer.", 8: "I'd say both are valuable in different ways. Money can be deployed quickly and reaches places you can't, but giving time is far more personal and often builds real relationships. Ideally you give what you can afford, whether that's cash or hours." },
      },
      {
        id: "volunteering-charity-q3",
        part: 1,
        examiner: "Who can you ask for help in your neighbourhood?",
        answers: { 6: "I can ask my neighbours for help. Also, I can ask the small shop near my home, because the owner is friendly. In an emergency, I can call the police or the people in my building.", 7: "My neighbours are the obvious people to ask, especially the ones I know well. There's also the small shop on the corner, where the owner is very friendly, and for anything serious I'd call the local police or the building manager.", 8: "My neighbours first, especially the ones I've known for years. There's also the little shop around the corner where the owner keeps an eye on everyone, and for anything more serious I'd go to the building manager or the local authorities." },
      },
      {
        id: "volunteering-charity-q4",
        part: 2,
        examiner: "Describe a time you did something to help other people. You should say: who you helped; what you did; when it happened; and explain how it made you feel.",
        answers: { 6: "I want to talk about last summer. My friends and I helped at an event in our village. We gave food and water to old people. We also helped children to find their seats. I did this on a Saturday morning, and it was very hot. We started early, so we were tired by the afternoon. Some people gave us cold drinks, and they said thank you many times. At the end, I felt very tired, but I was also happy. The old people said thank you, and it made me feel good. I want to help again next year.", 7: "I'd like to talk about a Saturday last summer when my friends and I helped at a community event in our village. We gave out food and water to the older people and helped families find their seats, and we also stayed after the event to clean up. It was a hot morning and quite tiring, but everyone was very grateful and kept thanking us. Some of the older people stayed to chat with us for a while, which was really nice. I felt genuinely happy at the end, and it reminded me how good it feels to do something useful for others without expecting anything back. I'd be happy to help again next year.", 8: "I'd like to talk about a Saturday last summer when a few friends and I volunteered at a community event in our village. We handed out food and water to the older residents and helped families find their seats, which doesn't sound like much but kept us on our feet all morning. We also stayed behind to help pack up the tables and clear the rubbish afterwards. It was hot and by noon I was ready for a nap, but the number of people who thanked us was genuinely heartwarming. A few of the older people stopped to chat with us for a while, which was a nice bonus. I came away feeling tired but oddly energised, with that quiet satisfaction you get from doing something useful without expecting anything back." },
      },
      {
        id: "volunteering-charity-q5",
        part: 3,
        examiner: "Should companies give workers time to volunteer?",
        answers: { 6: "Yes, I think so. When workers help other people, they feel happy. Also, the company looks good. If the company gives them a few hours every month, it is good for everyone.", 7: "I think it's a good idea. Giving staff a few hours a month to volunteer can boost morale and help the local community at the same time. It also looks good for the company, so it's a win for everyone.", 8: "I'd say yes, within reason. A few paid hours a month can be great for morale and it ties the company to its local community, which is good for its reputation as well. It shouldn't be forced, though, because volunteering that feels compulsory rather defeats the point." },
      },
      {
        id: "volunteering-charity-q6",
        part: 3,
        examiner: "How might people give to charity in the future?",
        answers: { 6: "I think people will give money with their phones. It is very easy now, so it will be more common in the future. Also, maybe people will give old clothes and things through apps.", 7: "I think digital donations will become even more common. People can already give in a few taps on their phone, and in the future it will probably be linked to everyday payments. There may also be more ways to donate goods or time through apps.", 8: "It's likely to be even more digital and immediate. Donating via an app or even automatically rounding up payments is already gaining ground, and I can imagine charitable giving becoming a seamless part of everyday transactions. There will probably be more ways to donate goods and skills as well, not just money." },
      },
      {
        id: "volunteering-charity-q7",
        part: 3,
        examiner: "What can young people learn from volunteering?",
        answers: { 6: "Young people can learn many things. They can learn to work with other people and to help them. Also, they can learn to be responsible. And they can see that small help is important.", 7: "I think they learn a lot. Volunteering teaches teamwork and responsibility, and it builds empathy because you spend time with people from different backgrounds. It's also good for confidence and looks useful on a CV.", 8: "Quite a lot, actually. It builds empathy and teamwork in a way that's hard to learn from a textbook, and it gives young people a real sense of responsibility. Many also develop practical skills like organising, communication and leadership, which are just as valuable on a CV as they are in life." },
      },
    ],
  },
};
