"use strict";



"use strict";

import Interactable from "../models/Interactable.js";
import { availabilities, talkables } from "./component_references.js";
import { dialogue_owners } from "../components/dialogue_component.js";
import { dialogues } from "./dialogues.js";

dialogue_owners["interactable"] = {};
availabilities["interactable"] = {};
availabilities["dialogue"] ||= {};
availabilities["textline"] ||= {};

class InteractableRegistry {
    #interactables = {};

    add(interactable_id, interactable) {
        this.#interactables[interactable_id] = interactable;

        const dialogue = interactable.getDialogueComponent();

        talkables["interactable"][interactable_id] = dialogue;

        availabilities["interactable"][interactable_id] = interactable.getAvailabilityComponent();
        availabilities["dialogue"][interactable_id] = dialogue.getAvailabilityComponent();

        Object.keys(dialogue.textlines).forEach(textline_key => {
            availabilities["textline"][interactable_id+":"+textline_key] = dialogue.textlines[textline_key].getAvailabilityComponent();
        });

        dialogue_owners["interactable"][dialogue.name] = interactable_id;
    }

    get(interactable_id) {
        if(!this.#interactables[interactable_id]) {
            throw new Error(`No interactable with id of "${interactable_id}" was found!`);
        }
        return this.#interactables[interactable_id];
    }

    getAll() {
        return this.#interactables;
    }
}

const interactableRegistry = new InteractableRegistry();

//interactableRegistry.add("altar1", new Interactable({name: "altar1", dialogue: dialogues["altar 1"]}));
interactableRegistry.add("test", new Interactable({name: "test", dialogue: dialogues["altar 1"]}));

export default interactableRegistry;
