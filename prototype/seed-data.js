/* ======================================================================
   CanonVerse seed data (pure data - no Firebase here, so it can be tested).

   Row format:  [id, title, type, release_date, inUniverseDate, plotSummary, releaseGroup]
     type: movie | tv | game | book
     releaseGroup (optional): the heading in release order, e.g. 'Predator'. A franchise that uses it
       also lists the heading order in its meta: releaseGroupOrder: ['Alien', 'Predator', ...]
     release_date: "YYYY-MM-DD" or "YYYY"
   chronology_order is assigned automatically: the order in which rows appear
   in this file (eras first, then rows inside an era) IS the in-universe order.

   !! This data was recalled from memory / earlier AI chats. Eras, dates and
   !! the in-universe order should be double-checked (e.g. on Wookieepedia /
   !! the MCU wiki) before the project is presented.
   ====================================================================== */

// Poster links: posters.json (made by fetch-posters.js) + posters-manual.json (your own links, they win).
const fs = require('fs');
const path = require('path');
function readJson(name) {
    try { return JSON.parse(fs.readFileSync(path.join(__dirname, name), 'utf8')); } catch (e) { return {}; }
}
const posters = Object.assign({}, readJson('posters.json'), readJson('posters-manual.json'));

function buildFranchise(meta, eras, chronologyIds) {
    const categories = {};
    let counter = 0;
    eras.forEach(([eraName, rows], i) => {
        categories[eraName] = {
            order: i + 1,
            media: rows.map(([id, title, type, release, inUniverse, summary, releaseGroup]) => {
                const item = {
                    id, title, type,
                    year: Number(String(release).slice(0, 4)),
                    era: eraName,
                    release_date: release,
                    chronology_order: ++counter
                };
                if (inUniverse) item.inUniverseDate = inUniverse;
                if (summary) item.plotSummary = summary;
                if (releaseGroup) item.releaseGroup = releaseGroup;
                if (posters[id]) item.posterPath = posters[id];
                return item;
            })
        };
    });
    // Optional: an explicit in-universe order (list of ids). Used when eras are NOT in-universe periods (e.g. MCU phases).
    if (chronologyIds) {
        const all = Object.values(categories).flatMap((c) => c.media);
        chronologyIds.forEach((id, i) => { all.find((m) => m.id === id).chronology_order = i + 1; });
    }
    return Object.assign({}, meta, { categories });
}

const franchises = {};

franchises['star-wars'] = buildFranchise(
    { title: 'Star Wars', posterURL: 'https://res.cloudinary.com/dtzp3riga/image/upload/v1746529976/star_wars_logo_atko9o.jpg' },
    [
        ['The High Republic Era', [
            ['sw-thr-1', 'Star Wars: Young Jedi Adventures', 'tv', '2023-05-04', 'High Republic', 'Preschool-friendly adventures of young Jedi trainees at the Jedi Temple on Tenoo.'],
            ['sw-thr-2', 'The Acolyte', 'tv', '2024-06-04', '132 BBY', 'A former Padawan investigates a series of murders that point to a Jedi master.']
        ]],
        ['Fall of the Jedi', [
            ['sw-01', 'Star Wars: Episode I - The Phantom Menace', 'movie', '1999-05-19', '32 BBY', 'Two Jedi help Queen Amidala resist a trade blockade and meet a boy named Anakin.'],
            ['sw-02', 'Star Wars: Episode II - Attack of the Clones', 'movie', '2002-05-16', '22 BBY', 'Obi-Wan uncovers a clone army while Anakin and Padme fall in love.'],
            ['sw-03', 'Star Wars: The Clone Wars (Movie)', 'movie', '2008-08-15', '22 BBY', 'Anakin takes on a new Padawan, Ahsoka Tano, during the war against the Separatists.'],
            ['sw-04', 'Star Wars: The Clone Wars (Series)', 'tv', '2008-10-03', '22-19 BBY', 'The Clone Wars as seen through Anakin, Obi-Wan, Ahsoka and the clone troopers.'],
            ['sw-05', 'Star Wars: Episode III - Revenge of the Sith', 'movie', '2005-05-19', '19 BBY', 'The war ends, the Republic becomes the Empire, and Anakin turns to the dark side.']
        ]],
        ['Reign of the Empire', [
            ['sw-06', 'Star Wars: The Bad Batch', 'tv', '2021-05-04', '19-12 BBY', 'Clone Force 99 looks for a place in the new Galactic Empire.'],
            ['sw-23', 'Star Wars Jedi: Fallen Order', 'game', '2019-11-15', '14 BBY', 'A surviving Padawan searches for a holocron of Jedi younglings while hunted by the Inquisitors.'],
            ['sw-07', 'Solo: A Star Wars Story', 'movie', '2018-05-25', '13 BBY', 'Young Han Solo joins a crew of smugglers and meets Chewbacca and Lando.'],
            ['sw-08', 'Obi-Wan Kenobi', 'tv', '2022-05-27', '9 BBY', 'Obi-Wan leaves exile on Tatooine to rescue young Leia.'],
            ['sw-24', 'Star Wars Jedi: Survivor', 'game', '2023-04-28', '5 BBY', 'Cal Kestis continues his fight against the Empire.'],
            ['sw-10', 'Star Wars Rebels', 'tv', '2014-10-03', '5-0 BBY', 'The crew of the Ghost helps build the early Rebel Alliance.'],
            ['sw-09', 'Andor', 'tv', '2022-09-21', '5-1 BBY', 'Cassian Andor becomes a rebel spy during the rise of the Rebellion.']
        ]],
        ['Age of Rebellion', [
            ['sw-11', 'Rogue One: A Star Wars Story', 'movie', '2016-12-16', '0 BBY', 'Rebels steal the plans for the Death Star.'],
            ['sw-12', 'Star Wars: Episode IV - A New Hope', 'movie', '1977-05-25', '0 BBY', 'Luke Skywalker joins the Rebellion and destroys the Death Star.'],
            ['sw-13', 'Star Wars: Episode V - The Empire Strikes Back', 'movie', '1980-05-21', '3 ABY', 'The Empire strikes at the Rebels; Luke trains with Yoda.'],
            ['sw-14', 'Star Wars: Episode VI - Return of the Jedi', 'movie', '1983-05-25', '4 ABY', 'The Rebels face the second Death Star and the Emperor.']
        ]],
        ['New Republic Era', [
            ['sw-15', 'The Mandalorian', 'tv', '2019-11-12', '9 ABY', 'A bounty hunter protects a mysterious child.'],
            ['sw-16', 'The Book of Boba Fett', 'tv', '2021-12-29', '9 ABY', 'Boba Fett tries to take over Jabba\'s old territory on Tatooine.'],
            ['sw-17', 'Ahsoka', 'tv', '2023-08-22', '9 ABY', 'Ahsoka Tano searches for Grand Admiral Thrawn.'],
            ['sw-22', 'Star Wars: Skeleton Crew', 'tv', '2024-12-03', '9 ABY', 'Four kids get lost in the galaxy and try to find their way home.']
        ]],
        ['Rise of the First Order', [
            ['sw-18', 'Star Wars Resistance', 'tv', '2018-10-07', '34 ABY', 'A young pilot spies on the First Order from Castillon.'],
            ['sw-19', 'Star Wars: Episode VII - The Force Awakens', 'movie', '2015-12-18', '34 ABY', 'Rey, Finn and Poe join the Resistance against the First Order.'],
            ['sw-20', 'Star Wars: Episode VIII - The Last Jedi', 'movie', '2017-12-15', '34 ABY', 'Rey seeks Luke Skywalker while the Resistance is hunted.'],
            ['sw-21', 'Star Wars: Episode IX - The Rise of Skywalker', 'movie', '2019-12-20', '35 ABY', 'The Skywalker saga ends with a final confrontation with Palpatine.']
        ]]
    ]
);

franchises['marvel-cinematic-universe'] = buildFranchise(
    // eraGrouping 'release' = the groups (phases) follow release order; the in-universe view is one flat list.
    { title: 'Marvel Cinematic Universe', eraGrouping: 'release', posterURL: 'https://res.cloudinary.com/dtzp3riga/image/upload/v1746529825/marvel_studios_logo_vlgxoc.jpg' },
    [
        ['Phase One', [
            ['mcu-03', 'Iron Man', 'movie', '2008-05-02', '2010', 'Tony Stark builds a suit of armor and becomes Iron Man.'],
            ['mcu-05', 'The Incredible Hulk', 'movie', '2008-06-13', '2011', 'Bruce Banner searches for a cure while hunted by the military.'],
            ['mcu-04', 'Iron Man 2', 'movie', '2010-05-07', '2010', 'Tony Stark faces pressure to hand over his tech.'],
            ['mcu-06', 'Thor', 'movie', '2011-05-06', '2011', 'The god of thunder is banished to Earth.'],
            ['mcu-01', 'Captain America: The First Avenger', 'movie', '2011-07-22', '1940s', 'Steve Rogers becomes Captain America during World War II.'],
            ['mcu-07', 'The Avengers', 'movie', '2012-05-04', '2012', 'Earth\'s heroes unite against Loki and the Chitauri.']
        ]],
        ['Phase Two', [
            ['mcu-09', 'Iron Man 3', 'movie', '2013-05-03', '2012', 'Tony Stark faces the Mandarin.'],
            ['mcu-08', 'Thor: The Dark World', 'movie', '2013-11-08', '2013', 'Thor battles the Dark Elves over the Aether.'],
            ['mcu-10', 'Captain America: The Winter Soldier', 'movie', '2014-04-04', '2014', 'Steve Rogers uncovers a conspiracy inside S.H.I.E.L.D.'],
            ['mcu-11', 'Guardians of the Galaxy', 'movie', '2014-08-01', '2014', 'A band of misfits fights to protect an Infinity Stone.'],
            ['mcu-13', 'Avengers: Age of Ultron', 'movie', '2015-05-01', '2015', 'The Avengers face Ultron, an AI gone wrong.'],
            ['mcu-14', 'Ant-Man', 'movie', '2015-07-17', '2015', 'Scott Lang becomes the Ant-Man.']
        ]],
        ['Phase Three', [
            ['mcu-15', 'Captain America: Civil War', 'movie', '2016-05-06', '2016', 'The Avengers split over government oversight.'],
            ['mcu-19', 'Doctor Strange', 'movie', '2016-11-04', '2016', 'A surgeon learns the mystic arts.'],
            ['mcu-12', 'Guardians of the Galaxy Vol. 2', 'movie', '2017-05-05', '2014', 'The Guardians meet Peter Quill\'s father.'],
            ['mcu-18', 'Spider-Man: Homecoming', 'movie', '2017-07-07', '2016', 'Peter Parker balances high school with being Spider-Man.'],
            ['mcu-20', 'Thor: Ragnarok', 'movie', '2017-11-03', '2017', 'Thor must escape Sakaar and stop Hela.'],
            ['mcu-17', 'Black Panther', 'movie', '2018-02-16', '2016', 'T\'Challa returns to Wakanda to take the throne.'],
            ['mcu-22', 'Avengers: Infinity War', 'movie', '2018-04-27', '2018', 'The Avengers fight Thanos for the Infinity Stones.'],
            ['mcu-21', 'Ant-Man and the Wasp', 'movie', '2018-07-06', '2018', 'Scott Lang and Hope van Dyne team up.'],
            ['mcu-02', 'Captain Marvel', 'movie', '2019-03-08', '1995', 'Carol Danvers becomes one of the universe\'s mightiest heroes.'],
            ['mcu-23', 'Avengers: Endgame', 'movie', '2019-04-26', '2018-2023', 'The surviving Avengers try to undo the Snap.'],
            ['mcu-24', 'Spider-Man: Far From Home', 'movie', '2019-07-02', '2024', 'Peter Parker faces new threats on a school trip.']
        ]],
        ['Phase Four', [
            ['mcu-16', 'Black Widow', 'movie', '2021-07-09', '2016', 'Natasha Romanoff confronts her past.']
        ]]
    ],
    // in-universe order (ids)
    ['mcu-01', 'mcu-02', 'mcu-03', 'mcu-04', 'mcu-05', 'mcu-06', 'mcu-07', 'mcu-09', 'mcu-08', 'mcu-10', 'mcu-11', 'mcu-12',
     'mcu-13', 'mcu-14', 'mcu-15', 'mcu-16', 'mcu-17', 'mcu-18', 'mcu-19', 'mcu-20', 'mcu-21', 'mcu-22', 'mcu-23', 'mcu-24']
);

franchises['dcu'] = buildFranchise(
    { title: 'DC Universe', posterURL: 'https://res.cloudinary.com/dtzp3riga/image/upload/v1746529976/dcu_logo_gi5cbo.jpg' },
    [
        ['Chapter One: Gods and Monsters', [
            ['dcu-01', 'Creature Commandos', 'tv', '2024-12-05', null, 'A team of monsters is sent on black-ops missions by Amanda Waller.'],
            ['dcu-02', 'Superman', 'movie', '2025-07-11', null, 'Superman balances his Kryptonian heritage and human upbringing.'],
            ['dcu-03', 'Peacemaker (Season 2)', 'tv', '2025-08-21', null, 'Peacemaker returns for a second season.']
        ]]
    ]
);

franchises['cosmere'] = buildFranchise(
    { title: 'Cosmere', posterURL: 'https://res.cloudinary.com/dtzp3riga/image/upload/v1746529976/cosmere_logo_dqnfva.jpg' },
    [
        ['Sel', [
            ['cos-01', 'Elantris', 'book', '2005', null, 'A fallen holy city and a prince who is cursed to live there.']
        ]],
        ['Scadrial: Mistborn Era 1', [
            ['cos-02', 'Mistborn: The Final Empire', 'book', '2006', null, 'A street thief joins a crew plotting to overthrow the immortal Lord Ruler.'],
            ['cos-03', 'Mistborn: The Well of Ascension', 'book', '2007', null, null],
            ['cos-04', 'Mistborn: The Hero of Ages', 'book', '2008', null, null]
        ]],
        ['Scadrial: Mistborn Era 2', [
            ['cos-05', 'Mistborn: The Alloy of Law', 'book', '2011', null, null],
            ['cos-06', 'Mistborn: Shadows of Self', 'book', '2015', null, null],
            ['cos-07', 'Mistborn: The Bands of Mourning', 'book', '2016', null, null],
            ['cos-08', 'Mistborn: The Lost Metal', 'book', '2022', null, null]
        ]],
        ['Nalthis', [
            ['cos-09', 'Warbreaker', 'book', '2009', null, 'Two princesses, a god-king and an exiled god in a land of Breath magic.']
        ]],
        ['Roshar', [
            ['cos-10', 'The Way of Kings', 'book', '2010', null, 'Book one of The Stormlight Archive.'],
            ['cos-11', 'Words of Radiance', 'book', '2014', null, null],
            ['cos-12', 'Oathbringer', 'book', '2017', null, null],
            ['cos-13', 'Rhythm of War', 'book', '2020', null, null],
            ['cos-14', 'Wind and Truth', 'book', '2024', null, null]
        ]]
    ]
);

// More franchises live in their own file in the franchises/ folder: one file each.
require('./franchises/alien-predator')(buildFranchise, franchises);

module.exports = { franchises, buildFranchise };
