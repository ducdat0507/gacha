const baseEffect = {

    maxCards: 1e12,

    bulk: 1,
    bulkPower: 0,
    bulkMult: 1,
    bulkMultBonus: 1,

    cardRChance: 1e-3,
    cardSRChance: 0.99999e-5,
    cardSSRChance: 0.99999e-7,
    cardURChance: 0.99999e-9,

    energyCap: 10,
    energySpeed: 1,
    
    points: 0,
    pointsExtra: 0,
    pointsMult: 1,

    shredMult: 1,
    shredRMult: 1,
    shredSRMult: 1,
    shredSSRMult: 1,
    shredURMult: 1,
    shredCrownMult: 10,

    fireGain: 1,
    waterGain: 1,
    leafGain: 1,
    sunGain: 1,
    moonGain: 1,
    fireDrawMult: 1,
    waterDrawMult: 1,
    leafDrawMult: 1,
    sunDrawMult: 1,
    moonDrawMult: 1,
    factionMult: 1,
    factionChance: 1e-6,

    cooldownTime: 3,
    breakTime: 5,
    breakSkip: 0.3,
    revealTime: 0.5,
    revealSkip: 1,

    pickitRate: 1,
    pickitMax: 5,
    autobuySpeed: 0,

    skillFireSkip: 60,
    skillFireStack: 1,
    skillFireCooldown: 120,
    skillWaterGain: 2,
    skillWaterCard: 1,
    skillWaterCard2: 1,
    skillWaterWait: 10,
    skillWaterSpeed: 1,
    skillWaterCooldown: 240,
    skillLeafMult: 2,
    skillLeafMultCrown: 1,
    skillLeafMultBase: 1,
    skillLeafCooldown: 600,
    skillSunBuff: 2,
    skillSunDebuff: 10,
    skillSunDup: 0,
    skillSunCooldown: 300,
    skillMoonBuff: 5,
    skillMoonDebuff: 2,
    skillMoonCooldown: 600,

    offlineLimit: 0,
    offlineLimitStrength: 0.4,

    legacyMinDraws: 1e12,
    legacyDrawCount: 3,
    legacyPickCount: 1,

    adCooldown: 900,
    adRerollCost: 1,
    adPointBoost: 4,
    adShredBoost: 3,
    adFactionBoost: 2,
    adDrawDurationMult: 1,
    adTimeDurationMult: 1,

    money: 5,
    exp: 100,
    expLevel: 0,
}

const flags = {
    unlocked: {
        points: false,
        shreds: false,
        energy: false,
        market: false,
        zip: false,
        faction: false,
        skills: false,
        pickit: false,
        iris: false,
        legacy: false,
        ad: false,
        adReroll: false,
    }
}

const priority = {
    additive_before:       0,
    additive:              1,
    additive_after:        2,
    multiplicative_before: 10,
    multiplicative:        11,
    multiplicative_after:  12,
    after_processing:      100,
}

const operator = {
    add: 0,
    multiply: 1,
}

const operatorData = {
    [operator.add]: {
        apply: (x, y) => x + y,
        display: (x) => "+" + x,
        identity: 0,
    },
    [operator.multiply]: {
        apply: (x, y) => x * y,
        display: (x) => "×" + x,
        identity: 1,
    },
}

const statEntries = {
    general: {
        items: {
            timeProgress: {
                display: () => _number(format.time(game.stats.timeProgress, 4)),
                cost: [100, "points"],
                event: "frame",
            },
            timePlayed: {
                display: () => _number(format.time(game.stats.timePlayed, 4)),
                cost: [100000, "points"],
                event: "frame",
            },
        }
    },
    legacy: {
        condition: () => flags.unlocked.legacy,
        items: {
            accountsSold: {
                display: () => _number(format(game.stats.accountsSold)),
                cost: [1, "exp"],
            },
            sep1: {
                separator: true,
                condition: () => flags.unlocked.legacy,
            },
            legacyCardsDrawn: {
                display: () => _number(format(game.stats.legacyCardsDrawn)),
                cost: [1, "exp"],
            },
        }
    },
    cards: { 
        items: {
            cardsDrawn: {
                display: () => _number(format(game.stats.cardsDrawn, 0, 13)),
                cost: [100, "points"],
            },
            sep0: {
                separator: true,
            },
            bulkDraw: {
                effect: "bulk",
                display: (x) => _number(format(x, 0, 7)),
                cost: [1e6, "points"],
            },
            bulkPower: {
                effect: "bulkPower",
                display: (x) => _number(format(x, 0, 7)),
                cost: [1e8, "points"],
            },
            bulkMult: {
                effect: "bulkMult",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [1e10, "points"],
            },
            conditionalMult: {
                condition: () => flags.unlocked.ad || (getConditionalBulkMult() > 1 && hasCard("standard", "ex", "detail")),
                display: () => _number("×" + format(getConditionalBulkMult(), 2, 7)),
                cost: [1e28, "points"],
                event: "frame",
            },
            energySpeed: {
                effect: "energySpeed",
                condition: () => flags.unlocked.ad || hasCard("standard", "ur", "n1b"),
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [1e16, "points"],
            },
            energyCap: {
                effect: "energyCap",
                condition: () => flags.unlocked.ad || hasCard("standard", "ex", "detail"),
                display: (x) => _number(format(x, 0, 7)),
                cost: [1e21, "points"],
            },
            sep1: {
                separator: true,
                condition: () => flags.unlocked.shreds,
            },
            cardRChance: {
                effect: "cardRChance",
                condition: () => flags.unlocked.shreds,
                display: (x) => format.chance(x, 0, 7),
                cost: [1e3, "shreds"],
            },
            cardSRChance: {
                effect: "cardSRChance",
                condition: () => flags.unlocked.shreds && (game.cards.standard?.r || game.stats.accountsSold > 0),
                display: (x) => format.chance(x, 0, 7),
                cost: [1e5, "shreds"],
            },
            cardSSRChance: {
                effect: "cardSSRChance",
                condition: () => flags.unlocked.shreds && (game.cards.standard?.sr || game.stats.accountsSold > 0),
                display: (x) => format.chance(x, 0, 7),
                cost: [1e7, "shreds"],
            },
            cardURChance: {
                effect: "cardURChance",
                condition: () => flags.unlocked.shreds && (game.cards.standard?.ssr || game.stats.accountsSold > 0),
                display: (x) => format.chance(x, 0, 7),
                cost: [1e9, "shreds"],
            },
        }
    },
    points: { 
        items: {
            calc: {
                display: () => {
                    let bulk = getDrawAmount();
                    return _number("~" + format((effects.points + effects.pointsExtra / 2) * effects.pointsMult * bulk, 0, 7))
                },
                cost: [10000, "energy"],
                event: "frame",
            },
            sep0: {
                separator: true,
            },
            base: {
                effect: "points",
                display: (x) => _number(format(x, 0, 7)),
                cost: [Math.E ** 20, "points"],
            },
            extra: {
                effect: "pointsExtra",
                display: (x) => _number("0~" + format(x, 0, 7)),
                cost: [Math.E ** 28, "points"],
            },
            mult: {
                effect: "pointsMult",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [Math.E ** 36, "points"],
            },
        }
    },
    shreds: { 
        condition: () => flags.unlocked.shreds,
        items: {
            base: {
                effect: "shredMult",
                display: (x) => _number(format(x, 0, 7)),
                cost: [1e4, "shreds"],
            },
            crownMult: {
                effect: "shredCrownMult",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [Math.E ** 12, "shreds"],
            },
            rMult: {
                effect: "shredRMult",
                condition: () => game.cards.standard?.r || game.stats.accountsSold > 0,
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [Math.E ** 15, "shreds"],
            },
            srMult: {
                effect: "shredSRMult",
                condition: () => game.cards.standard?.sr || game.stats.accountsSold > 0,
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [Math.E ** 20, "shreds"],
            },
            ssrMult: {
                effect: "shredSSRMult",
                condition: () => game.cards.standard?.ssr || game.stats.accountsSold > 0,
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [Math.E ** 30, "shreds"],
            },
            urMult: {
                effect: "shredURMult",
                condition: () => game.cards.standard?.ur || game.stats.accountsSold > 0,
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [Math.E ** 50, "shreds"],
            },
        }
    },
    faction: { 
        condition: () => flags.unlocked.faction,
        items: {
            calc: {
                display: () => {
                    if (!game.drawPref.faction) return "-";
                    let bulk = getDrawAmount();
                    return str.format.joiner.currency(_number("~" + format(effects[game.drawPref.faction + "Gain"] * effects.factionChance * effects.factionMult * bulk))
                        , str.currencies[game.drawPref.faction].name());
                },
                cost: [1000000, "energy"],
                event: "frame",
            },
            sep0: {
                separator: true,
            },
            chance: {
                effect: "factionChance",
                display: () => format.chance(effects.factionChance, 0, 7),
                cost: [1e10, "shreds"],
            },
            sep1: {
                separator: true,
            },
            fire: {
                effect: "fireGain",
                display: (x) => _number(format(x, 0, 7)),
                cost: [120, "fire"],
            },
            water: {
                effect: "waterGain",
                display: (x) => _number(format(x, 0, 7)),
                cost: [120, "water"],
            },
            leaf: {
                effect: "leafGain",
                display: (x) => _number(format(x, 0, 7)),
                cost: [120, "leaf"],
            },
            sun: {
                effect: "sunGain",
                display: (x) => _number(format(x, 0, 7)),
                cost: [120, "sun"],
            },
            moon: {
                effect: "moonGain",
                display: (x) => _number(format(x, 0, 7)),
                cost: [120, "moon"],
            },
            mult: {
                effect: "factionMult",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [1e18, "shreds"],
            },
            sep2: {
                condition: () => flags.unlocked.ad || (Math.max(effects.fireDrawMult, effects.waterDrawMult, effects.leafDrawMult, effects.sunDrawMult, effects.moonDrawMult) > 1 && hasCard("standard", "ex", "detail")),
                separator: true,
            },
            fireDrawMult: {
                condition: () => flags.unlocked.ad || (effects.fireDrawMult > 1 && hasCard("standard", "ex", "detail")),
                effect: "fireDrawMult",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [10000000, "fire"],
            },
            waterDrawMult: {
                condition: () => flags.unlocked.ad || (effects.waterDrawMult > 1 && hasCard("standard", "ex", "detail")),
                effect: "waterDrawMult",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [10000000, "water"],
            },
            leafDrawMult: {
                condition: () => flags.unlocked.ad || (effects.leafDrawMult > 1 && hasCard("standard", "ex", "detail")),
                effect: "leafDrawMult",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [10000000, "leaf"],
            },
            sunDrawMult: {
                condition: () => flags.unlocked.ad || (effects.sunDrawMult > 1 && hasCard("standard", "ex", "detail")),
                effect: "sunDrawMult",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [10000000, "sun"],
            },
            moonDrawMult: {
                condition: () => flags.unlocked.ad || (effects.moonDrawMult > 1 && hasCard("standard", "ex", "detail")),
                effect: "moonDrawMult",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [10000000, "moon"],
            },
        }
    },
    skills: { 
        condition: () => flags.unlocked.skills,
        items: {
            fireUse: {
                condition: () => hasCard("standard", "ssr", "s_fire"),
                display: () => _number(format(game.stats.skillsUsed.fire ?? 0)),
                cost: [1e5, "fire"],
            },
            fireCooldown: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_fire") && hasCard("standard", "ex", "detail")),
                effect: "skillFireCooldown",
                display: (x) => _number(format.time(x)),
                cost: [3e5, "fire"],
            },
            fireSkip: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_fire") && hasCard("standard", "ex", "detail")),
                effect: "skillFireSkip",
                display: (x) => _number(format.time(x)),
                cost: [9e5, "fire"],
            },
            fireStack: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_fire") && effects.skillFireStack > 1 && hasCard("standard", "ex", "detail")),
                effect: "skillFireStack",
                display: (x) => _number(format(x, 0, 7)),
                cost: [81e5, "fire"],
            },
            fireSep: {
                separator: true,
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_fire") && hasCard("standard", "ex", "detail")),
            },

            waterUse: {
                condition: () => hasCard("standard", "ssr", "s_water"),
                display: () => _number(format(game.stats.skillsUsed.water ?? 0)),
                cost: [1e5, "water"],
            },
            waterCooldown: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_water") && hasCard("standard", "ex", "detail")),
                effect: "skillWaterCooldown",
                display: (x) => _number(format.time(x)),
                cost: [3e5, "water"],
            },
            waterGain: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_water") && hasCard("standard", "ex", "detail")),
                effect: "skillWaterGain",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [9e5, "water"],
            },
            waterWait: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_water") && hasCard("standard", "ex", "detail")),
                effect: "skillWaterWait",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [27e5, "water"],
            },
            waterCard: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_water") && effects.skillWaterCard > 1 && hasCard("standard", "ex", "detail")),
                effect: "skillWaterCard",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [81e5, "water"],
            },
            waterCard2: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_water") && effects.skillWaterCard2 > 1 && hasCard("standard", "ex", "detail")),
                effect: "skillWaterCard2",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [81e5, "water"],
            },
            waterSpeed: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_water") && effects.skillWaterSpeed > 1 && hasCard("standard", "ex", "detail")),
                effect: "skillWaterSpeed",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [243e5, "water"],
            },
            waterSep: {
                separator: true,
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_water") && hasCard("standard", "ex", "detail")),
            },

            leafUse: {
                condition: () => hasCard("standard", "ssr", "s_leaf"),
                display: () => _number(format(game.stats.skillsUsed.leaf ?? 0)),
                cost: [1e5, "leaf"],
            },
            leafCooldown: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_leaf") && hasCard("standard", "ex", "detail")),
                effect: "skillLeafCooldown",
                display: (x) => _number(format.time(x)),
                cost: [3e5, "leaf"],
            },
            leafMult: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_leaf") && hasCard("standard", "ex", "detail")),
                effect: "skillLeafMult",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [9e5, "leaf"],
            },
            leafMultCrown: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_leaf") && effects.skillLeafMultCrown > 1 && hasCard("standard", "ex", "detail")),
                effect: "skillLeafMultCrown",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [81e5, "leaf"],
            },
            leafMultBase: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_leaf") && effects.skillLeafMultBase > 1 && hasCard("standard", "ex", "detail")),
                effect: "skillLeafMultBase",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [81e5, "leaf"],
            },
            leafSep: {
                separator: true,
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_leaf") && hasCard("standard", "ex", "detail")),
            },
            
            sunUse: {
                condition: () => hasCard("standard", "ssr", "s_sun"),
                display: () => _number(format(game.stats.skillsUsed.sun ?? 0)),
                cost: [1e5, "sun"],
            },
            sunCooldown: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_sun") && hasCard("standard", "ex", "detail")),
                effect: "skillSunCooldown",
                display: (x) => _number(format.time(x)),
                cost: [3e5, "sun"],
            },
            sunBuff: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_sun") && hasCard("standard", "ex", "detail")),
                effect: "skillSunBuff",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [9e5, "sun"],
            },
            sunDebuff: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_sun") && hasCard("standard", "ex", "detail")),
                effect: "skillSunDebuff",
                display: (x) => _number("/" + format(x, 2, 7)),
                cost: [27e5, "sun"],
            },
            sunDup: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_sun") && effects.skillSunDup > 0 && hasCard("standard", "ex", "detail")),
                effect: "skillSunDup",
                display: (x) => _number(format.chance(x)),
                cost: [81e5, "sun"],
            },
            sunSep: {
                separator: true,
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_sun") && hasCard("standard", "ex", "detail")),
            },

            moonUse: {
                condition: () => hasCard("standard", "ssr", "s_moon"),
                display: () => _number(format(game.stats.skillsUsed.moon ?? 0)),
                cost: [1e5, "moon"],
            },
            moonCooldown: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_moon") && hasCard("standard", "ex", "detail")),
                effect: "skillMoonCooldown",
                display: (x) => _number(format.time(x)),
                cost: [3e5, "moon"],
            },
            moonBuff: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_moon") && hasCard("standard", "ex", "detail")),
                effect: "skillMoonBuff",
                display: (x) => _number("×" + format(x, 2, 7)),
                cost: [9e5, "moon"],
            },
            moonDebuff: {
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_moon") && hasCard("standard", "ex", "detail")),
                effect: "skillMoonDebuff",
                display: (x) => _number("/" + format(x, 2, 7)),
                cost: [27e5, "moon"],
            },
            moonSep: {
                separator: true,
                condition: () => flags.unlocked.ad || (hasCard("standard", "ssr", "s_moon") && hasCard("standard", "ex", "detail")),
            },

            sep0: {
                separator: true,
                condition: () => game.stats.reactionCount > 0 && !(flags.unlocked.ad || hasCard("standard", "ex", "detail"))
            },
            reaction: {
                condition: () => game.stats.reactionCount > 0,
                display: () => _number(format(game.stats.reactionCount ?? 0)),
                cost: [1e14, "shreds"],
            },
        }
    }
}