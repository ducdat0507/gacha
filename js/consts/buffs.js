const buffs = {
    draw: {
        pointsMult: {
            icons: [
                "mynaui:fat-arrow-up-solid",
                "mdi:star-four-points-circle-outline",
            ],
            effects: [
                (args) => args.mult,
                (args) => args.duration,
            ],
            effectors: {
                pointsMult: [priority.after_processing, operator.multiply, (x) => fx(0)],
            }
        },
        shredsMult: {
            icons: [
                "mynaui:fat-arrow-up-solid",
                "lucide:shredder",
            ],
            effects: [
                (args) => args.mult,
                (args) => args.duration,
            ],
            effectors: {
                shredMult: [priority.after_processing, operator.multiply, (x) => fx(0)],
            }
        },
        factionMult: {
            icons: [
                "mynaui:fat-arrow-up-solid",
                "majesticons:bookmark-line",
            ],
            effects: [
                (args) => args.mult,
                (args) => args.duration,
            ],
            effectors: {
                factionMult: [priority.after_processing, operator.multiply, (x) => fx(0)],
            }
        }
    },
    time: {
        energySpeed: {
            icons: [
                "mdi:radar",
                "material-symbols:bolt-outline-rounded",
            ],
            effects: [
                (args) => args.mult,
                (args) => args.duration,
            ],
            effectors: {
                energySpeed: [priority.after_processing, operator.multiply, (x) => fx(0)],
            }
        },
    },
}