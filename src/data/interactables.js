"use strict";



"use strict";

import Interactable from "../models/interactable.js";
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

interactableRegistry.add("altar1", new Interactable({id: "altar1", name: "altar of the Keeper of Knowledge", dialogue: dialogues["altar 1"]}));
interactableRegistry.add("altar2", new Interactable({id: "altar2", name: "altar of the Swift Hunter", dialogue: dialogues["altar 2"]}));
interactableRegistry.add("altar3", new Interactable({id: "altar3", name: "altar of the Fluffy Overlord", dialogue: dialogues["altar 3"]}));
interactableRegistry.add("altar4", new Interactable({id: "altar4", name: "altar of the Steel Defender", dialogue: dialogues["altar 4"]}));
interactableRegistry.add("altar5", new Interactable({id: "altar5", name: "altar of the Mother of Mending", dialogue: dialogues["altar 5"]}));
//community voted for "Healmommy", this is close enough
interactableRegistry.add("altar6", new Interactable({id: "altar6", name: "altar of the Mountainbreaker", dialogue: dialogues["altar 6"]}));


export default interactableRegistry;
