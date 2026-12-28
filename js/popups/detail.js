popups.detail = {
    state: {},
    elms: {},
    call(effect, statGroup, statId) {
        let popup = makePopup();

        this.state = {
            effect,
            statGroup,
            statId
        }

        let statData = statEntries[statGroup].items[statId]

        popup.$body.append(
            $make("div.header", 
                $makeHTML("h3", verbify(str.stats[statGroup].items[statId].name()))
            ),
            $make("div.info",
                this.elms.info = $make("div.detail-items")
            )
        );

        let actions = $make("div.actions");
        popup.$body.append(actions);

        let close = $make("button", str.popups.common.action_close());
        close.onclick = () => popup.close();
        actions.append(close);

        this.onUpdate();
        return popup;
    },
    onUpdate() {
        this.elms.info.textContent = "";

        let {effect, statGroup, statId} = this.state;
        let statData = statEntries[statGroup].items[statId];
        let value = baseEffect[effect];

        this.elms.info.append(
            $make("div.stat-entry",
                $make("span", str.popups.detail.strings.base()),
                $makeHTML("span.value", statData.display(value)),
            ),
        );
        for (let priority in effectors) {
            let hr = false;
            for (let eftr of effectors[priority]) {
                let [source, target, op, effector] = eftr;
                if (target == effect && effector != operatorData[op].identity) {
                    if (!hr) {
                        hr = true;
                        this.elms.info.append(
                            $make("hr"),
                        );
                    }

                    let eftrValue = effector;
                    if (op == operator.add) eftrValue = statData.display(eftrValue);
                    else eftrValue = format(eftrValue, 2);

                    value = operatorData[op].apply(value, effector);

                    this.elms.info.append(
                        $make("div.stat-entry",
                            $makeHTML("span", this.formatSource(source)),
                            $makeHTML("span.value", _number(operatorData[op].display(eftrValue))),
                            $makeHTML("span.value", statData.display(value)),
                        ),
                    );
                }
            }
        }
        this.elms.info.append(
            $make("hr"),
            $make("div.stat-entry",
                $make("span", str.popups.detail.strings.final()),
                $makeHTML("span.value", statData.display(effects[effect])),
            ),
        );
    },
    formatSource(source) {
        if (source[0] == "card") {
            return `${_icon("1tfd:card-1")} <rarity rarity="${source[2]}"></rarity> ${str.cards[source[1]][source[2]][source[3]].name()}`;
        }
        if (source[0] == "buff") {
            return `${_icon("mynaui:fat-arrow-up")} ${str.buffs[source[1]][source[2]].name()}`;
        }
        if (source[0] == "skill") {
            return `${_icon("material-symbols:bolt-outline-rounded")} ${str.skills[source[1]].name()}`;
        }
        return source.join(",");
    },
    onClose() {
        this.state = {};
        this.elms = {};
    }
}