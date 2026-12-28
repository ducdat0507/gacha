popups.savelist = {
    state: {},
    elms: {},

    call() {
        if (!cloud.save) return;

        let popup = makePopup();

        popup.$body.append(
            $make("div.header", 
                $makeHTML("h3", str.popups.savelist.title())
            ),
            this.elms.info = $make("div.info")
        );

        let actions = $make("div.actions");
        popup.$body.append(actions);

        let close = $make("button", str.popups.common.action_close());
        close.onclick = () => popup.close();
        actions.append(close);

        this.updateSaves();
        return popup;
    },
    updateSaves() {
        let i18n = str.popups.savelist;
        this.elms.info.innerText = "";
        this.elms.info.append($make("p", i18n.strings.busy()));

        cloud.listSaves().then((data) => {
            this.elms.info.innerText = "";
            let cloudLength = 1;
            for (let slot in data) {
                cloudLength = Math.max(cloudLength, +slot + 2);
            }
            cloudLength = Math.min(cloudLength, cloud.maxSaveSlots);
            for (let slot = 0; slot < cloudLength; slot++) {
                this.elms.info.append(this.makeSaveSlot(slot, data[slot]));
            }
        })
    },
    makeSaveSlot(slot, data) {
        let i18n = str.popups.savelist;
        let elm = $make("article.save-slot")

        if (data) {
            let info = $make("div.slot-info");
            elm.append(info);
            info.append(
                $make("h3", slot == 0 ? i18n.strings.slotAuto() : i18n.strings.slotNumber(slot))
            )
            if (data.timestamp) {
                info.append(
                    $makeHTML("span", i18n.strings.lastSaved(_number(format.time((Date.now() - data.timestamp) / 1000))))
                )
            }
            if (data.summary) {
                info.append($make("hr"))
                let saveSummary = $make("div.formula")
                info.append(saveSummary);
                function makeSummaryEntry(title, content) {
                    if (saveSummary.childElementCount >= 2) return;
                    let entry = $make("div", $make("span", title), $make("span.number", content));
                    saveSummary.append(entry);
                }

                if (data.summary.timePlayed) makeSummaryEntry(str.stats.general.items.timePlayed.name(), format.time(data.summary.timePlayed));
                if (data.summary.accountsSold) makeSummaryEntry(str.stats.legacy.items.accountsSold.name(), format(data.summary.accountsSold, 0, 13));
                if (data.summary.cardsDrawn) makeSummaryEntry(verbify(str.stats.cards.items.cardsDrawn.name()), format(data.summary.cardsDrawn, 0, 13));
            }
        } else {
            elm.append(
                $make("div.slot-info.empty", 
                    $make("div", i18n.strings.slotEmpty())
                )
            );
        }

        let actions = $make("div.slot-actions");
        elm.append(actions);

        let save = $make("button", i18n.strings.action_save());
        save.onclick = () => {
            const save = () => {
                let popup = callPopup("prompt", i18n.strings.busy_saving(), i18n.strings.busy_desc(), {});
                saveToCloud(slot, () => {
                    popup.close();
                    this.updateSaves();
                }, true)
            }
            if (slot != 0 && data != null) {
                let busy = callPopup("prompt", i18n.strings.busy_loading(), i18n.strings.busy_desc(), {});
                cloud.load(slot).then((data) => {
                    busy.close();
                    let popup = callPopup("prompt", 
                        i18n.strings.override_title(), 
                        i18n.strings.override_desc(slot),
                        {
                            no: i18n.strings.override_action_no(),
                            "": "",
                            yes$danger: i18n.strings.override_action_yes(),
                        },
                        (x) => {
                            if (x == "yes") {
                                save();
                            }
                        }
                    );

                    popup.$content.insertAdjacentElement("afterend", $make("hr"));
                    let saveSummary = $make("div.formula.save-summary");
                    popup.$content.insertAdjacentElement("afterend", saveSummary);
                    createSaveSummary(data, saveSummary);
                }).catch(e => {
                    busy.close();
                })
            } else {
                save();
            }
        }

        if (data) {
            let load = $make("button", i18n.strings.action_load());
            load.onclick = () => {
                let busy = callPopup("prompt", i18n.strings.busy_loading(), i18n.strings.busy_desc(), {});
                cloud.load(slot).then((data) => {
                    busy.close();
                    popups.save.showImportPopup(data, "cloudload");
                }).catch(e => {
                    busy.close();
                })
            }
            actions.append(load);
        }
        
        actions.append(save);

        if (data && slot != 0) {
            let del = $make("button.f-fire", i18n.strings.action_delete());
            del.onclick = () => {
                let busy = callPopup("prompt", i18n.strings.busy_loading(), i18n.strings.busy_desc(), {});
                cloud.load(slot).then((data) => {
                    busy.close();
                    let popup = callPopup("prompt", 
                        i18n.strings.delete_title(), 
                        i18n.strings.delete_desc(slot),
                        {
                            no: i18n.strings.delete_action_no(),
                            "": "",
                            yes$danger: i18n.strings.delete_action_yes(),
                        },
                        (x) => {
                            if (x == "yes") {
                                let busy2 = callPopup("prompt", i18n.strings.busy_deleting(), i18n.strings.busy_desc(), {});
                                cloud.clearSave(slot).then(() => {
                                    busy2.close();
                                    this.updateSaves();
                                }).catch(() => {
                                    busy2.close();
                                    this.updateSaves();
                                })
                            }
                        }
                    );

                    popup.$content.insertAdjacentElement("afterend", $make("hr"));
                    let saveSummary = $make("div.formula.save-summary");
                    popup.$content.insertAdjacentElement("afterend", saveSummary);
                    createSaveSummary(data, saveSummary);

                }).catch(e => {
                    busy.close();
                })
            }
            actions.append(del);
        }

        return elm
    },
    onClose() {
        this.state = {};
        this.elms = {};
    }
}