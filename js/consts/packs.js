const packs = {
    standard_legacy: {
        legacy: {
            cost: [4.99, "money"],
            condition: () => !game.flags.boughtPacks.standard_legacy?.legacy,
            onBuy() {
                let cards = [
                    ["standard_legacy", "ex", "legacy"],
                    ["standard_legacy", "ex", "zip"],
                    ["standard_legacy", "ex", "pickit"],
                    ["standard_legacy", "ex", "ads"],
                    ["standard_legacy", "r", "n0"],
                ].map(([pack, rarity, id]) => [pack, rarity, id, 1, true])
                callPopup("draw", { res: [], cards});
            },
            effects: [],
        },
    }
}