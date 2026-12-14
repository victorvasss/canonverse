/* Alien and Predator.  Row format: [id, title, type, release_date, inUniverseDate, plotSummary, releaseGroup]
   The ORDER of the rows below is the in-universe order (eras first, then rows inside an era).
   Release order uses the releaseGroup headings listed in releaseGroupOrder.
   !! Written from memory: please double-check the dates and the in-universe placement before presenting. */
module.exports = function (buildFranchise, franchises) {
    franchises['alien-predator'] = buildFranchise(
        // No posterURL yet: the overview card shows the title until you add a logo link here.
        { title: 'Alien and Predator', releaseGroupOrder: ['Alien', 'Predator', 'Crossovers', 'Shorts and games'] },
        [
            ['Predator: Hunts Through History', [
                ['ap-p01', 'Predator: Killer of Killers', 'movie', '2025-06-06', '841-1942', 'Three warriors from different centuries - a Viking, a ninja and a WWII pilot - are hunted by Predators.', 'Predator'],
                ['ap-p02', 'Prey', 'movie', '2022-08-05', '1719', 'A young Comanche hunter, Naru, faces a Predator in the Great Plains.', 'Predator']
            ]],
            ['Predator: Modern Day', [
                ['ap-p03', 'Predator', 'movie', '1987-06-12', '1987', 'A rescue team is hunted in a Central American jungle.', 'Predator'],
                ['ap-p04', 'Predator 2', 'movie', '1990-11-21', '1997', 'A Predator hunts gangs in a heat-wave-stricken Los Angeles.', 'Predator'],
                ['ap-x01', 'Alien vs. Predator', 'movie', '2004-08-13', '2004', 'Humans are caught between Aliens and Predators beneath an Antarctic pyramid.', 'Crossovers'],
                ['ap-x02', 'Aliens vs. Predator: Requiem', 'movie', '2007-12-25', '2004', 'A hybrid creature crash-lands outside a small Colorado town.', 'Crossovers'],
                ['ap-p05', 'Predators', 'movie', '2010-07-09', null, 'A group of killers is dropped onto an alien hunting preserve.', 'Predator'],
                ['ap-p06', 'The Predator', 'movie', '2018-09-14', '2018', 'A Predator crash-lands on Earth and a group of soldiers gets involved.', 'Predator']
            ]],
            ['Prometheus Era', [
                ['ap-a01', 'Prometheus', 'movie', '2012-06-08', '2093', 'A crew follows a star map to a distant moon in search of humanity\'s origins.', 'Alien'],
                ['ap-s01', 'Alien: Covenant - The Crossing', 'movie', '2017', '2094', 'A short following Elizabeth Shaw and David after Prometheus.', 'Shorts and games'],
                ['ap-s02', 'Alien: Covenant - Last Supper', 'movie', '2017', '2104', 'A short showing the Covenant crew before the ship is hit.', 'Shorts and games'],
                ['ap-s03', 'Alien: Covenant - Meet Walter', 'movie', '2017', '2104', 'A short introducing the synthetic Walter.', 'Shorts and games'],
                ['ap-a02', 'Alien: Covenant', 'movie', '2017-05-19', '2104', 'A colony ship crew finds a planet that seems too good to be true.', 'Alien']
            ]],
            ['Alien Era', [
                ['ap-a03', 'Alien: Earth', 'tv', '2025-08-12', '2120', 'A ship crashes on Earth and a group of hybrids called Wendy and the Lost Boys are involved.', 'Alien'],
                ['ap-a04', 'Alien', 'movie', '1979-05-25', '2122', 'The crew of the Nostromo answers a distress call and brings something deadly aboard.', 'Alien'],
                ['ap-a05', 'Alien: Isolation', 'game', '2014-10-07', '2137', 'Amanda Ripley searches Sevastopol Station for answers about her mother and is hunted by a lone Alien.', 'Shorts and games'],
                ['ap-a06', 'Alien: Romulus', 'movie', '2024-08-16', '2142', 'Young colonists scavenge an abandoned space station and find the Xenomorphs.', 'Alien'],
                ['ap-a07', 'Aliens', 'movie', '1986-07-18', '2179', 'Ripley returns to LV-426 with a squad of marines.', 'Alien'],
                ['ap-a08', 'Alien 3', 'movie', '1992-05-22', '2179', 'Ripley crash-lands on a prison planet with a Xenomorph.', 'Alien']
            ]],
            ['Resurrection Era', [
                ['ap-a09', 'Alien Resurrection', 'movie', '1997-11-26', '2381', 'Scientists clone Ripley and the Alien Queen two centuries after her death.', 'Alien']
            ]],
            ['Unplaced', [
                ['ap-p07', 'Predator: Badlands', 'movie', '2025-11-07', null, 'A young Predator outcast hunts on a hostile planet with an unlikely ally.', 'Predator'],
                ['ap-s04', 'Alien: Alone', 'movie', '2019', null, 'A short from the Alien anthology of 2019.', 'Shorts and games'],
                ['ap-s05', 'Alien: Containment', 'movie', '2019', null, 'A short from the Alien anthology of 2019.', 'Shorts and games'],
                ['ap-s06', 'Alien: Harvest', 'movie', '2019', null, 'A short from the Alien anthology of 2019.', 'Shorts and games'],
                ['ap-s07', 'Alien: Night Shift', 'movie', '2019', null, 'A short from the Alien anthology of 2019.', 'Shorts and games'],
                ['ap-s08', 'Alien: Ore', 'movie', '2019', null, 'A short from the Alien anthology of 2019.', 'Shorts and games'],
                ['ap-s09', 'Alien: Specimen', 'movie', '2019', null, 'A short from the Alien anthology of 2019.', 'Shorts and games']
            ]]
        ]
    );
};
