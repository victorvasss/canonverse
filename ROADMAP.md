# CanonVerse roadmap

Every idea for the project, grouped by when it makes sense and ordered inside each group from easiest to hardest. Last updated 14 December 2026.

## How to use this file

- Find your items by your name in each line.
- When you finish something, change `- [ ]` to `- [x]` and its status in the same pull request as the code.
- New idea? Add a line in the right group and mention it in your pull request.
- Owners follow the team split agreed in the Team Plan.

## Areas

| | Area | Owner |
|---|---|---|
| A | Data and accounts | Viktor |
| B | Tracker UI and franchise content | Thanos |
| C | Community (votes, profile, orders) | Abdul |
| D | Integrations and quality (TMDB, popup, tests, docs) | Emre |

## Do next, in this order

1. Merge the Alien/Predator pull request (Thanos)
2. Progress saved in the browser: the service, then the tick boxes and progress bar (Viktor, Thanos)
3. Franchise data: Dune, Lord of the Rings, Star Trek, plus banners (Thanos)
4. Details popup with TMDB posters and summaries (Emre)
5. Custom viewing order form, which also covers the course's form requirement (Abdul)

## Working now

Already in the Angular app.

- [x] **Franchise overview with poster cards**: Franchises load live from Firestore and show as poster cards. _Easy · Thanos · done_
- [x] **Header search**: Typing in the header filters the franchise overview. _Easy · Thanos · done_
- [x] **Tracker page with list and card views**: Eras, in-universe and release order, media type filter, list and card layout. _Medium · Thanos · done_ MCU follows its release-order phases; franchises with release groups can also sort mixed.
- [x] **Prototype design carried over**: Header, colours, poster cards and list rows match the prototype. _Medium · Thanos · done_ The Google Fonts link was removed because it broke the production build; the heading font is still to be chosen.
- [x] **Automated tests**: 19 tests cover the app, search, cards, media items and the tracker page. _Medium · Thanos · done_ More tests are added with each feature.
- [x] **Database connection and live site**: Firestore data service; every merge to main deploys to the live site. _Medium · Viktor · done_
- [x] **Franchise data**: Star Wars (26 items), MCU (24, in phases), DCU (3), Cosmere (14), with posters. _Medium · Thanos · done_ Content stays with one person so the data is consistent.

## Next: this semester, no login needed

Ordered from easiest to hardest. Progress is saved in the browser until login exists.

- [ ] **Franchise banners**: A wide banner image at the top of each franchise page instead of a plain title. _Easy · Thanos · not started_ The page already shows a banner when the data has a bannerURL; only the images are missing.
- [ ] **Era logos**: A small logo next to each era heading. _Easy · Thanos · not started_ Needs a logo image per era in the data.
- [ ] **Terminology tab**: Explains terms per franchise: BBY and ABY, Legends versus canon, MCU phases. _Medium · Thanos, Emre · not started_ Franchise text from Thanos, tab built by Emre.
- [ ] **Franchise: Star Trek**: Series, films and the newer shows, in release order and in stardate order. _Hard · Thanos · not started_ Popular pick. The biggest of the four: many series, so eras are by series.
- [ ] **Franchise: Dune**: The books, the 1984 film, the miniseries and Villeneuve's films. _Medium · Thanos · not started_ Niche pick. Books are not in TMDB, so those entries are written by hand.
- [ ] **Franchise: Lord of the Rings**: Tolkien's books, Jackson's films and The Rings of Power on one Middle-earth timeline. _Medium · Thanos · not started_ Popular pick. Good test for the canon vote: books versus adaptations.
- [ ] **Franchise: Alien and Predator**: The Alien films, the Predator films and the crossovers, with both timeline and release grouping. _Easy · Thanos · in a pull request_ Live in the database. Grouping code is in a pull request. The soft-canon call for the AVP films comes with the canon vote.
- [ ] **Mark as consumed, progress bar and percentage**: Tick items off; a bar shows how far you are in each franchise. _Medium · Viktor, Thanos · in the prototype, needs porting_ Prototype has it. Saved in the browser first, moves to the account later.
- [ ] **Hide items from my progress**: Leave out items you do not count, such as non-canon ones. _Medium · Viktor, Thanos · not started_ Needs the progress service first.
- [ ] **Details popup**: Click an item to see poster, summary, type, era and release date. _Medium · Emre · in the prototype, needs porting_ Prototype has it. Poster and summary come from TMDB.
- [ ] **Whole poster is clickable, watched badge on the poster**: In card view the poster opens the details; a round badge shows watched. _Medium · Thanos, Emre · in the prototype, needs porting_ Prototype has it. Waits for the popup and the progress service.
- [ ] **Custom viewing order form**: Create your own order from a franchise's items and save it in the browser. _Medium · Abdul · not started_ Also covers the course's form-handling requirement before login exists.
- [ ] **More details per item**: Cast, runtime, where to watch. _Hard · Emre · not started_ From TMDB; depends on the popup.

## Look and feel: ideas to decide as a team

Ideas for making the site look more modern. Nothing here is built until the team agrees on the look; colours and fonts stay as they are unless we decide otherwise.

- [ ] **Heading font that really loads**: The prototype's Hauora link never worked on Google Fonts, so headings use a fallback font today. Host the font file in the project so it always shows. _Easy · Thanos · not started_ Needs the Hauora font file, or we choose another heading font together.
- [ ] **Banner hero on franchise pages**: Banner image with a soft dark gradient and the franchise title laid over it, plus the progress ring beside it. _Medium · Thanos · not started_ Needs banners first; works with the progress bar later.
- [ ] **Card hover and polish on the overview**: Posters lift slightly on hover, a gentle shadow, a short tagline under the grid title. _Easy · Thanos · not started_ Small change, big difference in feel.
- [ ] **Filter chips and a segmented sort control**: Media types as tap-able chips and the sort as a two-part switch instead of dropdown menus. _Medium · Thanos · not started_ Faster on a phone. Same behaviour, different controls.
- [ ] **Timeline look for eras**: A vertical line with era markers and the era logo, so the in-universe order reads like a timeline. _Medium · Thanos · not started_ Fits the idea of the site best; pairs with era logos.
- [ ] **Type badges and tick animation**: Colour-coded type badges on items and a small animation when you tick something off. _Medium · Thanos, Viktor · not started_ Waits for the progress ticks.
- [ ] **Loading skeletons and friendly empty states**: Grey placeholder cards while data loads instead of the word Loading. _Easy · Thanos · not started_ Also helps the usability test.
- [ ] **Dark mode**: A dark theme for evening use; the nerdy audience will like it. _Medium · Thanos · not started_ Colour choices are decided together.
- [ ] **Contrast and keyboard check**: Check the gold and purple on cream for readability and make everything usable by keyboard. _Easy · Thanos, Emre · not started_ Good material for the usability test and the report.

## Semester: login and database

Starts once the browser-only version works. Aim to have it by the class on 11 Jan.

- [ ] **Track a franchise**: Follow a franchise so it shows on your profile. _Easy · Abdul · in the prototype, needs porting_ Prototype has it.
- [ ] **Sign-up and sign-in with usernames**: Usernames instead of email addresses on screen. _Hard · Viktor · not started_ Firebase signs in with an email, so usernames need a small extra collection to keep them unique.
- [ ] **Save progress to the account**: Progress follows you across devices. _Medium · Viktor · not started_ Replaces the browser-only storage; the service is built so this swap is small.
- [ ] **Profile page**: Progress per franchise and tracked franchises in one place. _Medium · Abdul · in the prototype, needs porting_ Prototype has it.

## Semester: community votes and ratings

Needs login, because a vote belongs to a person.

- [ ] **Canon vote**: Canon, soft canon or non-canon for each item. _Medium · Abdul · in the prototype, needs porting_ Prototype has it. Decision: keep three levels; they have clear meanings. A five-point scale fits the quality rating better.
- [ ] **Community result and canon score**: A percentage and a split bar from everyone's votes. _Medium · Abdul · not started_ Builds on the canon vote.
- [ ] **Quality star rating**: Separate from canon: how good is it? _Medium · Abdul · not started_ Same pattern as the canon vote, different scale.

## Semester, only if there is time

Large pieces that make a good bonus, but the project works without them.

- [ ] **Share orders, hearts and popular orders**: Publish a custom order; others heart it; a list of the most popular. _Hard · Abdul, Viktor · not started_ Needs login and a way to count hearts safely.
- [ ] **Seasons and episodes for TV shows**: Track a show episode by episode, not as one item. _Hard · Thanos, Viktor, Emre · not started_ Large amount of data and a change to the data model.

## Later, after the course

Good ideas to keep, not for the deadline.

- [ ] **More franchises: Doctor Who, Harry Potter**: Held back for now in favour of the four above. _Medium · Thanos · not started_ Doctor Who: decide new series only or classic too.
- [ ] **More than franchises**: Standalone series, book series, anything with an order worth tracking. _Medium · Thanos · not started_ Mostly a small change to how franchises are described.
- [ ] **Profile pictures and banners**: Upload an image for your profile. _Hard · Abdul, Viktor · not started_ Needs file storage and checks on uploads.
- [ ] **Characters tab**: Characters per franchise with the items they appear in. _Hard · Thanos, Emre · not started_ A lot of data to collect.
- [ ] **Friends**: See what friends have watched and compare progress. _Hard · Abdul, Viktor · not started_ Needs login, friend requests and privacy rules.
- [ ] **Vote counting that cannot be cheated**: Move vote counting from the browser to a server function. _Hard · Viktor · not started_ Firestore rules limit damage today; this closes the gap.

