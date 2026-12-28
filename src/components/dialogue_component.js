"use strict";

import { availability_havers } from "../data/component_references.js";
import { branch_behaviors } from "../enums.js";
import { Rewards } from "../rewards.js";
import AvailabilityComponent from "./availability_component.js";

const dialogue_owners = {};

class DialogueComponent {
    
    #availability;

    constructor({
        name,
        getName,
        starting_text,
        getStartingText = function(){return this.starting_text},
        ending_text = "go back",
        is_unlocked,
        textlines = {},
        actions = {},
        display_conditions = {},
        description = "",
        getDescription = function(){return this.description},
        location_name
    }){ 
        this.name = name; //functions mostly as an id
        this.getName = getName || function(){return this.name;};
        this.starting_text = starting_text;
        this.getStartingText = getStartingText;
        this.ending_text = ending_text;
        this.#availability = new AvailabilityComponent({is_unlocked: is_unlocked ?? true, display_conditions});
        this.textlines = textlines;
        this.actions = actions;
        this.description = description;
        this.getDescription = getDescription;

        this.location_name = location_name; //this is purely informative and wrong value shouldn't cause any actual issues
    }

    getAvailabilityComponent() {
        return this.#availability;
    }
}

class Textline {

    #availability;

    constructor({
                name,
                text,
                possible_texts,
                getText,
                is_branch_only = false,
                is_unlocked,
                rewards = {
                        textlines: [],
                        locations: [],
                        dialogues: [],
                        traders: [],
                        stances: [],
                        flags: [],
                        items: [],
                        locks: {},
                        //reputation reward from textlines is currently not supported
                        },
                delayed_rewards = [],
                branches_into = [],
                branch_behavior = branch_behaviors.KEEP,
                dialogue_return_text,
                locks_lines = [], //for lines to be locked in >same< dialogue
                //it's a simplified version of doing rewards: {locks: textlines: {...blah blah blah, values from it are actually autofilled in that form in a script at the end of this file
                otherUnlocks,
                required_flags,
                display_conditions = [],
                start_conditions = {},
                hide_conditions = {},
            }) 
    {
        this.name = name; // displayed option to click, don't make it too long
        this.text = text; // what's shown after clicking
        this.possible_texts = possible_texts; 
        //if getText is custom, provide all possible texts through possible_texts and then just return value at index; 
        //this allows existing mechanisms to check if text keys are correct
        this.getText = getText || function(){return this.text;};
        this.otherUnlocks = otherUnlocks || function(){return;};

        this.#availability = new AvailabilityComponent({is_unlocked: is_unlocked ?? true, start_conditions, display_conditions, hide_conditions});
        this.is_branch_only = is_branch_only; //if true, textline won't be displayed in overall view and instead will only be available as a branch dialogue
        this.rewards = rewards || {};
        this.branches_into = branches_into;
        this.branch_behavior = branch_behavior; //obviously only used if branches_into is in use
        this.dialogue_return_text = dialogue_return_text; //again, only used in branch, to quit it

        this.rewards = new Rewards(rewards);
        
        this.rewards.textlines ||= [];
        this.rewards.locations ||= [];
        this.rewards.dialogues ||= [];
        this.rewards.traders ||= [];
        this.rewards.stances ||= [];
        this.rewards.flags ||= [];
        this.rewards.items ||= [];
        
        this.required_flags = required_flags; //generally could be handled via display_conditions but offers a bit more freedom allowing a condition of /not/ having a flag too

        this.locks_lines = locks_lines;

        this.rewards.locks = rewards.locks || {};
        if(!this.rewards.locks.textlines) {
            this.rewards.locks.textlines = {};
        }
        //related text lines that get locked; might be itself, might be some previous line 
        //e.g. line finishing quest would also lock line like "remind me what I was supposed to do"

        this.delayed_rewards = delayed_rewards;
    }
    
    getAvailabilityComponent() {
        return this.#availability;
    }
}

availability_havers.push(DialogueComponent, Textline);

export { DialogueComponent, Textline, dialogue_owners };