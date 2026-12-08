"use strict";

/*
    Basically something that can hold dialogues and actions without being an NPC, e.g. an altar
*/
import { DialogueComponent } from "../components/dialogue_component.js";
import AvailabilityComponent from "../components/availability_component.js";
import { availability_havers, talkables } from "../data/component_references.js";

talkables["interactable"] = {};

class Interactable {

    #dialogue;
    #availability;

    constructor(data) {
        
        this.id = data.id || data.name;
        this.name = data.name || "";

        this.tags = {"interactable": true};
        if(data.dialogue) {
            this.tags["talkable"] = true;
            this.#dialogue = data.dialogue;
            if(!this.#dialogue.starting_text) {
                this.#dialogue.starting_text = `Interact with ${this.name}`;
            }
        } else {
            this.#dialogue = new DialogueComponent({});
        }

        this.description = data.description || this.#dialogue.description;
        this.getDescription = data.getDescription || this.#dialogue.getDescription;
    
        this.unlock_message = this.#dialogue?.unlock_message;

        this.#availability = new AvailabilityComponent({is_unlocked: data.is_unlocked ?? true});
    }

    getName() {
        return this.name;
    }

    getAvailabilityComponent() {
        return this.#availability;
    }

    getDialogueComponent() {
        return this.#dialogue;
    }

    getDialogueAvailability() {
        return this.getDialogueComponent().getAvailabilityComponent();
    }

    getTextlines() {
        return this.#dialogue.textlines;
    }

    getAvailableTextlines(context) {
        const lines = this.getTextlines();
        const available_lines = {};
        Object.keys(lines).forEach(line_key => {
            if(lines[line_key].canBeDisplayed(context)) {
                available_lines[line_key] = lines[lines];
            }
        });
        return available_lines;
    }

    //specifically GameActions
    getActions() {
        return this.#dialogue.actions;
    }

    //specifically GameActions
    getAvailableActions(context) {
        const actions = this.getTextlines();
        const available_actions = {};
        Object.keys(actions).forEach(action_key => {
            if(actions[action_key].canBeDisplayed(context)) {
                available_actions[action_key] = actions[actions];
            }
        });
        return available_actions;
    }
}

availability_havers.push(Interactable);

export default Interactable;