"use strict";

import DialogueAction from "../models/dialogue_action.js";

import {DialogueComponent, Textline} from "../components/dialogue_component.js";
import { Rewards } from "../rewards.js";
import { branch_behaviors } from "../enums.js";
import { availabilities } from "./component_references.js";
import { condition_sets } from "./condition_sets.js";

const dialogues = {};

const dialogue_conditions = {
    blessings_unlocked: {
        display_conditions: {
            flags: ["are_temple_blessings_unlocked"],
        },
    }
};

const money_condition_sets = {
    money_2: {
        display_conditions: {
            money: {
                number: 2000,
            },
        },
        start_conditions: {
            money: {
                number: 2000,
                remove: true,
            },
        },
    },
    money_5: {
        display_conditions: {
            money: {
                number: 5000,
            },
        },
        start_conditions: {
            money: {
                number: 5000,
                remove: true,
            },
        },
    },
    money_15: {
        display_conditions: {
            money: {
                number: 15000,
            },
        },
        start_conditions: {
            money: {
                number: 15000,
                remove: true,
            },
        },
    },
    money_50: {
        display_conditions: {
            money: {
                number: 50000,
            },
        },
        start_conditions: {
            money: {
                number: 50000,
                remove: true,
            },
        },
    },
};

//One dialogue is only allowed to be used on single NPC or interactable; if it needs to be present in two locations, make the NPC/interactable present in both instead

//Dialogues for NPCs
(function(){
    dialogues["village elder"] = new DialogueComponent({
        //ram
        name: "village elder",
        textlines: {
            "hello": new Textline({
                name: "elder hello",
                text: "elder hello answ",
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["what happened", "where am i", "dont remember", "about"]}],
                },
                locks_lines: ["hello"],
            }),
            "what happened": new Textline({
                name: "elder head hurts",
                text: "elder head hurts answ",
                is_unlocked: false,
                locks_lines: ["what happened", "where am i", "dont remember"],
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["ask to leave 1"]}],
                    quest_progress: [
                        {quest_id: "Lost memory", task_index: 0},
                    ]
                },
            }),
            "where am i": new Textline({
                name: "elder where",
                text: "elder where answ",
                is_unlocked: false,
                locks_lines: ["what happened", "where am i", "dont remember"],
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["ask to leave 1"]}],
                    quest_progress: [
                        {quest_id: "Lost memory", task_index: 0},
                    ]
                },
            }),
            "dont remember": new Textline({
                name: "elder remember",
                text: "elder remember answ",
                is_unlocked: false,
                locks_lines: ["what happened", "where am i", "dont remember"],
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["ask to leave 1"]}],
                    quest_progress: [
                        {quest_id: "Lost memory", task_index: 0},
                    ]
                },
            }),
            "about": new Textline({
                name: "elder who",
                text: "elder who answ",
                is_unlocked: false,
                locks_lines: ["about"]
            }),
            "ask to leave 1": new Textline({
                name: "elder leave 1",
                text: "elder leave 1 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["need to"]}],
                },
                locks_lines: ["ask to leave 1"],
            }),
            "need to": new Textline({
                name: "elder need to",
                text: "elder need to answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["rats", "ask to leave 2", "starting gear"]}],
                    locations: [{location: "Infested field"}],
                    activities: [{location:"Village", activity:"weightlifting"}, {location:"Village",activity:"running"}],
                    quest_progress: [
                        {quest_id: "Lost memory", task_index: 1},
                    ]
                },
                locks_lines: ["need to"],
            }),
            "starting gear": new Textline({
                name: "elder starting gear",
                text: "elder starting gear answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["equipment", "dagger", "sword", "spear", "axe", "hammer", "none"]}],
                },
                branches_into: ["dagger", "sword", "spear", "axe", "hammer", "none"],
                branch_behavior: branch_behaviors.DROP,
            }),
            "dagger": new Textline({
                name: "elder dagger",
                text: "elder weapon answ",
                is_unlocked: false,
                is_branch_only: true,
                locks_lines: ["starting gear"],
                rewards: {
                    items: [
                        {item: "Cheap iron dagger", quality: 50},
                    ]
                }
            }),
            "sword": new Textline({
                name: "elder sword",
                text: "elder weapon answ",
                is_unlocked: false,
                is_branch_only: true,
                locks_lines: ["starting gear"],
                rewards: {
                    items: [
                        {item: "Cheap iron sword", quality: 50},
                    ]
                }
            }),
            "spear": new Textline({
                name: "elder spear",
                text: "elder weapon answ",
                is_unlocked: false,
                is_branch_only: true,
                locks_lines: ["starting gear"],
                rewards: {
                    items: [
                        {item: "Cheap iron spear", quality: 50},
                    ]
                }
            }),
            "axe": new Textline({
                name: "elder axe",
                text: "elder weapon answ",
                is_unlocked: false,
                is_branch_only: true,
                locks_lines: ["starting gear"],
                rewards: {
                    items: [
                        {item: "Cheap iron axe", quality: 50},
                    ]
                }
            }),
            "hammer": new Textline({
                name: "elder hammer",
                text: "elder weapon answ",
                is_unlocked: false,
                is_branch_only: true,
                locks_lines: ["starting gear"],
                rewards: {
                    items: [
                        {item: "Cheap iron battle hammer", quality: 50},
                    ]
                }
            }),
            "none": new Textline({
                name: "elder none",
                text: "elder weapon none answ",
                is_unlocked: false,
                is_branch_only: true,
                locks_lines: ["starting gear"],
            }),
            "equipment": new Textline({
                name: "elder eq",
                text: "elder eq answ",
                is_unlocked: false,
                locks_lines: ["equipment"],
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["money"]}],
                    traders: [{trader: "village trader"}]
                }
            }),
            "money": new Textline({
                name: "elder money",
                text: "elder money answ",
                is_unlocked: false,
                locks_lines: ["money"],
                rewards: {
                    activities: [{location: "Village", activity: "fieldwork"}],
                }
            }),
            "other work": new Textline({
                //unlocked by same dialogue that unlocks cave, but hidden behind lvl 9 farming req
                name: "elder other work",
                text: "elder other work answ",
                is_unlocked: false,
                locks_lines: ["other work"],
                rewards: {
                    actions: [{location: "Village", action: "dig canal"}],
                    quests: ["Village expansion"],
                },
                display_conditions: {
                    skills: {"Farming": 9},
                }
            }),
            "finished digging": new Textline({
                name: "elder finished digging",
                text: "elder finished digging answ",
                is_unlocked: false,
                locks_lines: ["finished digging"],
                rewards: {
                    money: 350, //50 more than same time spent on fieldwork in town farms with lvl 10 farming
                    textlines: [{dialogue: "village elder", lines: ["other work 2"]}],
                    quest_progress: [
                        {quest_id: "Village expansion", task_index: 1},
                    ]
                },
            }),
            "other work 2": new Textline({
                name: "elder other work 2",
                text: "elder other work 2 answ",
                is_unlocked: false,
                locks_lines: ["other work 2"],
                rewards: {
                    actions: [{location: "Village", action: "bridge mat delivery"}],
                    quest_progress: [
                        {quest_id: "Village expansion", task_index: 2},
                    ],
                    textlines: [{dialogue: "village elder", lines: ["bridge materials"]}],
                },
            }),
            "bridge materials": new Textline({
                name: "elder bridge materials",
                text: "elder bridge materials answ",
                is_unlocked: false,
                locks_lines: ["bridge materials"],
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["leave for materials"]}],
                    activities: [{location:"Nearby cave", activity: "mining stone"}],
                    locations: [{location:"Nearby cave"}], //if somehow it wasn't unlocked yet
                    dialogues: ["old craftsman"], //if somehow it wasn't unlocked yet
                }
            }),
            "leave for materials": new Textline({
                name: "elder leave for materials materials",
                text: "elder leave for materials materials answ",
                is_unlocked: false,
                locks_lines: ["leave for materials"],
            }),

            "bridge finished": new Textline({
                name: "elder bridge finished",
                text: "elder bridge finished answ",
                is_unlocked: false,
                locks_lines: ["bridge materials", "bridge finished"],
                rewards: {
                    //rep is from task
                    money: 4000,
                    textlines: [{dialogue: "village elder", lines: ["other work 3"]}],
                    quest_progress: [
                        {quest_id: "Village expansion", task_index: 4},
                    ]
                },
            }),

            "other work 3": new Textline({
                name: "elder dragonflies",
                text: "elder dragonflies answ",
                is_unlocked: false,
                locks_lines: ["other work 3"],
                rewards: {
                    locations: [{location: "Infested woods"}],
                    quest_progress: [
                        {quest_id: "Village expansion", task_index: 5},
                    ]                   
                },
            }),

            "dragonflies killed": new Textline({
                name: "elder dragonflies killed",
                text: "elder dragonflies killed answ",
                is_unlocked: false,
                locks_lines: ["dragonflies killed"],
                rewards: {
                    money: 800,
                    textlines: [{dialogue: "village elder", lines: ["further work"]}],
                    quest_progress: [
                        {quest_id: "Village expansion", task_index: 6},
                    ]      
                },
            }),

            "further work": new Textline({
                name: "elder further work",
                text: "elder further work answ",
                is_unlocked: false,
                //doesn't lock itself for now; to be updated with lock, unlocks, and different text when more stuff is added on the other side of river
            }),

            "ask to leave 2": new Textline({
                name: "elder leave 2",
                text: "elder leave 2 answ",
                is_unlocked: false,
            }),
            "rats": new Textline({
                name: "elder rats",
                text: "elder rats answ",
                is_unlocked: false,
            }),
            "cleared field": new Textline({ //will be unlocked on clearing infested field combat zone
                name: "elder cleared 1",
                text: "elder cleared 1 answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Nearby cave"}, {location: "Infested field"}, {location: "Shack"}],
                    textlines: [{dialogue: "village elder", lines: ["ask to leave 3", "other work"]}],
                    dialogues: ["old craftsman"],
                },
                locks_lines: ["ask to leave 2", "cleared field", "cleared field alt"],
                required_flags: {no: ["is_gathering_unlocked"]},
            }),
            "cleared field alt": new Textline({ //if gathering is already unlocked, as that means player already met the craftsman
                name: "elder cleared 1 alt",
                text: "elder cleared 1 alt answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Nearby cave"}, {location: "Infested field"}, {location: "Shack"}],
                    textlines: [{dialogue: "village elder", lines: ["ask to leave 3"]}],
                },
                locks_lines: ["ask to leave 2", "cleared field", "cleared field alt"],
                required_flags: {yes: ["is_gathering_unlocked"]},
            }),
            "ask to leave 3": new Textline({
                name: "elder leave 3",
                text: "elder leave 3 answ",
                rewards: {
                    locations: [{location: "Nearby cave"}, {location: "Infested field"}],
                    dialogues: ["old craftsman"],
                },
                is_unlocked: false,
            }),
            "cleared room": new Textline({
                name: "elder room clear",
                text: "elder room clear answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Eastern mill"}],
                    quests: ["It won't mill itself"],
                },
                locks_lines: ["cleared room"],
            }),
            "cleared cave": new Textline({
                name: "elder cave clear",
                text: "elder cave clear answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["ask to leave 4", "crab rumors", "amulet"]}],
                    locations: [{location: "Forest road"}, {location: "Infested field"}, {location: "Nearby cave"}],
                    dialogues: ["village guard"],
                    quest_progress: [
                        {quest_id: "Lost memory", task_index: 2},
                    ]
                },
                locks_lines: ["ask to leave 3", "rats", "cleared cave", "leave for materials"],
            }),
            "ask to leave 4": new Textline({
                name: "elder leave 4",
                text: "elder leave 4 answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Forest road"}, {location: "Infested field"}, {location: "Nearby cave"}],
                    dialogues: ["village guard", "old craftsman"],
                    textlines: [{dialogue: "village elder", lines: ["about guard", "amulet"]}],
                },
            }),
            "amulet": new Textline({
                name: "elder amulet",
                text: "elder amulet answ",
                is_unlocked: false,
                locks_lines: ["amulet"],
                rewards: {
                    items: ["Old ram's horn"],
                },
                display_conditions: {
                    reputation: {Village: 400},
                },
            }),
            "about guard": new Textline({
                name: "elder about guard",
                text: "elder about guard answ",
                is_unlocked: false,
                required_flags: {yes: ["is_guard_met"]},
                locks_lines: ["about guard"],
            }),
            "new tunnel": new Textline({
                name: "elder tunnel",
                text: "elder tunnel answ",
                is_unlocked: false,
                locks_lines: ["new tunnel"],
            }),

            "crab rumors": new Textline({
                name: "elder crab rumors",
                text: "elder crab rumors answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["crab where"]}],
                },
                display_conditions: {
                    hero_level: 25,
                },
                locks_lines: ["crab rumors"],
            }),
            
            "crab where": new Textline({
                name: "elder crab where",
                text: "elder crab where answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "village elder", lines: ["crab hunt"]}],
                },
                locks_lines: ["crab where"],
            }),
            "crab hunt": new Textline({
                name: "elder crab hunt",
                text: "elder crab hunt answ",
                is_unlocked: false,
                rewards: {
                    actions: [{location: "Village", action: "hike down river"}],
                    quests: ["Giant Enemy Crab"],
                },
                locks_lines: ["crab hunt"]
            }),
            
            "more training": new Textline({
                name: "elder training",
                possible_texts: ["elder training answ 1", "elder training answ 2"],
                getText: function(context){
                    if(context?.season === "Winter") {
                        return this.possible_texts[1];
                    } else {
                        return this.possible_texts[0];
                    }
                },
                is_unlocked: false,
                locks_lines: ["more training"],
                rewards: {
                    global_activities: ["swimming", "climbing"],
                    actions: [{location: "Nearby cave", action: "climb the mountain"}],
                    locks: {
                        quests: ["Swimming alternative unlock"]
                    }
                }
            })
        },
        description: "elder description",
    });

    dialogues["old craftsman"] = new DialogueComponent({
        //badger
        name: "old craftsman",
        is_unlocked: false,
        textlines: {
            "hello": new Textline({
                name: "craftsman hello",
                text: "craftsman hello answ",
                rewards: {
                    textlines: [{dialogue: "old craftsman", lines: ["learn", "leave", "about guard", "about craftsman"]}],
                },
                locks_lines: ["hello"],
            }),
            "learn": new Textline({
                name: "craftsman learn",
                text: "craftsman learn answ",
                rewards: {
                    textlines: [{dialogue: "old craftsman", lines: ["remind1", "remind2", "remind3", "remind4"]}],
                    items: ["Old pickaxe" ,"Old axe", "Old sickle", "Old shovel"],
                    flags: ["is_gathering_unlocked", "is_crafting_unlocked"],
                },
                locks_lines: ["learn","leave"],
                is_unlocked: false,
            }),
            "leave": new Textline({
                name: "craftsman leave",
                text: "craftsman leave answ",
                is_unlocked: false,
            }),

            "about craftsman": new Textline({
                name: "craftsman about craftsman",
                text: "craftsman about craftsman answ",
                is_unlocked: false,
                locks_lines: ["about craftsman"],
                rewards: {
                    textlines: [{dialogue: "old craftsman", lines: ["gauntlets"]}],
                },
            }),
            "gauntlets": new Textline({
                name: "craftsman gauntlets",
                text: "craftsman gauntlets answ",
                is_unlocked: false,
                locks_lines: ["gauntlets"],
                rewards: new Rewards({
                    recipes: [
                        {category: "crafting", subcategory: "items", recipe_id: "Spiked metal gauntlets"},
                    ]
                }),
                display_conditions: {
                    items_by_id: {
                        "Metal gauntlets": {
                            count: 1,
                            remove: false,
                        }
                    }
                }
            }),
            
            "remind1": new Textline({
                name: "craftsman remind 1",
                text: "craftsman remind 1 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "old craftsman", lines: ["remind4", "about craftsman"]}],
                },
            }),
            "remind2": new Textline({
                name: "craftsman remind 2",
                text: "craftsman remind 2 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "old craftsman", lines: ["remind4", "about craftsman"]}],
                },
            }),
            "remind3": new Textline({
                name: "craftsman remind 3",
                text: "craftsman remind 3 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "old craftsman", lines: ["remind4", "about craftsman"]}],
                },
            }),
            "remind4": new Textline({
                name: "craftsman remind 4",
                text: "craftsman remind 4 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "old craftsman", lines: ["about craftsman"]}],
                },
            }),
            "about guard": new Textline({
                name: "craftsman about guard",
                text: "craftsman about guard answ",
                is_unlocked: false,
                required_flags: {yes: ["is_guard_met"]},
                locks_lines: ["about guard"],
            }),
        },
        description: "craftsman description",
    });

    dialogues["village guard"] = new DialogueComponent({
        name: "village guard",
        is_unlocked: false,
        textlines: {
            "hello": new Textline({
                name: "guard hello",
                text: "guard hello answ",
                rewards: {
                    textlines: [{dialogue: "village guard", lines: ["tips", "job", "hi"]}],
                    flags: ["is_guard_met"],
                },
                locks_lines: ["hello"],
            }),
            "job": new Textline({
                name: "guard job",
                is_unlocked: false,
                text: "guard job answ",
                rewards: {
                    activities: [{location:"Village", activity:"patrolling"}],
                },
                locks_lines: ["job"],
            }),
            "tips": new Textline({
                name: "guard tips",
                is_unlocked: false,
                text: "guard tips answ",
                rewards: {
                    textlines: [{dialogue: "village guard", lines: ["teach"]}],
                },
            }),
            "hi": new Textline({
                name: "guard hi",
                is_unlocked: false,
                text: "guard hi answ",
                display_conditions: {
                    reputation: {Village: 200},
                },
                rewards: {
                    actions: [{dialogue: "village guard", action: "ask for pats"}, {dialogue: "village guard", action: "try to pat"}],
                },
                locks_lines: ["hi"],
            }),
            "teach": new Textline({
                name: "guard teach",
                is_unlocked: false,
                text: "guard teach answ",
                rewards: {
                    locations: [{location: "Sparring with the village guard (quick)"}, {location: "Sparring with the village guard (heavy)"}],
                },
                locks_lines: ["teach"],
            }),
            "quick": new Textline({
                name: "guard quick",
                is_unlocked: false,
                text: "guard quick answ",
                otherUnlocks: () => {
                    if(dialogues["village guard"].textlines["heavy"].isFinished()) {
                        dialogues["village guard"].textlines["wide"].setUnlocked();
                    }
                },
                locks_lines: ["quick"],
                rewards: {
                    stances: ["quick"],
                    skill_xp: {
                        Combat: 100,
                    }
                }
            }),
            "heavy": new Textline({
                name: "guard heavy",
                is_unlocked: false,
                text: "guard heavy answ",
                otherUnlocks: () => {
                    if(dialogues["village guard"].textlines["quick"].isFinished()) {
                        dialogues["village guard"].textlines["wide"].setUnlocked();
                    }
                },
                locks_lines: ["heavy"],
                rewards: {
                    stances: ["heavy"],
                    skill_xp: {
                        Combat: 100,
                    }
                }
            }),
            "wide": new Textline({
                name: "guard wide",
                is_unlocked: false,
                text: "guard wide answ",
                locks_lines: ["wide"],
                rewards: {
                    stances: ["wide"],
                    textlines: [{dialogue: "village guard", lines: ["serious", "hi", "tips 2", "teach more"]}],
                    skill_xp: {
                        Combat: 100,
                    }
                }
            }),
            "teach more": new Textline({
                name: "guard teach more",
                is_unlocked: false,
                text: "guard teach more answ",
                locks_lines: ["teach more"],
            }),
            "serious": new Textline({
                name: "guard serious",
                is_unlocked: false,
                text: "guard serious answ",
                locks_lines: ["serious"],
            }),
            "tips 2": new Textline({
                name: "guard tips 2",
                is_unlocked: false,
                text: "guard tips 2 answ",
                rewards: {
                    textlines: [{dialogue: "village guard", lines: ["scars"]}],
                }
            }),
            "scars": new Textline({
                name: "guard scars",
                is_unlocked: false,
                text: "guard scars answ",
                locks_lines: ["scars"],
            }),
        },
        actions: {
            "ask for pats": new DialogueAction({
                action_id: "ask for pats",
                is_unlocked: false,
                repeatable: true,
                starting_text: "guard pats",
                floating_click_effects: ['(ノ= ⩊ = )ノ', '( ´･･)ﾉ'],
                description: "",
                action_text: "",
                success_text: "guard pats answ",
                attempt_duration: 0,
                success_chances: [1],
            }),
            "try to pat": new DialogueAction({
                action_id: "try to pat",
                is_unlocked: false,
                repeatable: true,
                starting_text: "guard try",
                floating_click_effects: ['(ノ= ⩊ = )ノ', '( ´･･)ﾉ'],
                description: "",
                action_text: "",
                success_texts: ["guard try answ", "guard try answ too short"],
                getSuccessText: function(context) {
                    if(context.character.getUniversalHeight() === "very short") {
                        return this.success_texts[1];
                    } else {
                        return this.success_texts[0];
                    }
                },
                success_text: "guard try answ",
                attempt_duration: 0,
                success_chances: [1],
            }),
        },
        description: "guard description",
    });

    dialogues["village millers"] = new DialogueComponent({
        //cat and mouse
        name: "village millers",
        textlines: {
            "hello": new Textline({
                name: "millers hello",
                text: "millers hello answ",
                rewards: {
                    textlines: [{dialogue: "village millers", lines: ["how", "young", "about guard"]}],
                },
                locks_lines: ["hello"],
            }),
            "how": new Textline({
                is_unlocked: false,
                name: "millers how",
                text: "millers how answ",
                rewards: {
                    textlines: [{dialogue: "village millers", lines: ["sure"]}],
                },
                locks_lines: ["how"],
            }),
            "sure": new Textline({
                is_unlocked: false,
                name: "millers sure",
                text: "millers sure answ",
                rewards: {
                    quest_progress: [{quest_id: "It won't mill itself", task_index: 0}],
                    locations: [{location: "Eastern storehouse"}],
                },
                locks_lines: ["sure"],
            }),
            "young": new Textline({
                is_unlocked: false,
                name: "millers young",
                text: "millers young answ",
                locks_lines: ["young"],
            }),
            "cleared storage": new Textline({
                is_unlocked: false,
                name: "millers cleared",
                text: "millers cleared answ",
                locks_lines: ["cleared storage"],
                rewards: {
                    quest_progress: [{quest_id: "It won't mill itself", task_index: 1}],
                    actions: [{location: "Village", action: "search for delivery"}],
                },
            }),
            "delivered": new Textline({
                is_unlocked: false,
                name: "millers delivered",
                text: "millers delivered answ",
                locks_lines: ["delivered"],
                rewards: {
                    textlines: [{dialogue: "village millers", lines: ["kiss"]}],
                    quest_progress: [{quest_id: "It won't mill itself", task_index: 2}],
                    actions: [{location: "Village", action: "search for delivery"}],
                },
            }),
            "kiss": new Textline({
                is_unlocked: false,
                name: "millers kiss",
                text: "millers kiss answ",
                branches_into: ["kiss both", "kiss cat", "kiss mouse", "reject nice", "reject mean"],
            }),
            "kiss both": new Textline({
                is_branch_only: true,
                name: "millers kiss both",
                text: "millers kiss both answ",
                locks_lines: ["kiss"],
                rewards: {
                    textlines: [{dialogue: "village millers", lines: ["kiss more", "how2"]}],
                }
            }),
            "kiss cat": new Textline({
                is_branch_only: true,
                name: "millers kiss cat",
                text: "millers kiss cat answ",
                locks_lines: ["kiss"],
                rewards: {
                    textlines: [{dialogue: "village millers", lines: ["kiss more", "how2"]}],
                }
            }),
            "kiss mouse": new Textline({
                is_branch_only: true,
                name: "millers kiss mouse",
                text: "millers kiss mouse answ",
                locks_lines: ["kiss"],
                rewards: {
                    textlines: [{dialogue: "village millers", lines: ["kiss more", "how2"]}],
                }
            }),
            "reject nice": new Textline({
                is_branch_only: true,
                name: "millers reject nice",
                text: "millers reject nice answ",
                locks_lines: ["kiss"],
                rewards: {
                    textlines: [{dialogue: "village millers", lines: ["how2"]}],
                }
            }),
            "reject mean": new Textline({
                is_branch_only: true,
                name: "millers reject mean",
                text: "millers reject mean answ",
                locks_lines: ["kiss"],
                rewards: {
                    textlines: [{dialogue: "village millers", lines: ["how2"]}],
                }
            }),
            "kiss more": new Textline({
                is_unlocked: false,
                name: "millers kiss more",
                text: "millers kiss more answ",
                locks_lines: ["kiss more"],
            }),
            "how2": new Textline({
                is_unlocked: false,
                name: "millers how2",
                text: "millers how2 answ",
            }),
            "about guard": new Textline({
                name: "millers about guard",
                text: "millers about guard answ",
                is_unlocked: false,
                required_flags: {yes: ["is_guard_met"]},
                locks_lines: ["about guard"],
            }),
        },
        description: "millers description",
    });

    dialogues["gate guard"] = new DialogueComponent({
        name: "gate guard",
        textlines: {
            "enter": new Textline({
                name: "g guard hello",
                text: "g guard hello answ",
            }),
            "enter 2": new Textline({
                name: "g guard entry",
                text: "g guard entry answ",
                is_unlocked: false,
                locks_lines: ["enter", "enter 2"],
                rewards: {
                    textlines: [{dialogue: "gate guard", lines: ["entry rep", "entry remind"]}],
                    actions: [{dialogue: "gate guard", action: "pay fee"}],
                }
            }), 
            "entry remind": new Textline({
                name: "g guard entry remind",
                text: "g guard entry remind answ",
                is_unlocked: false,
            }), 
            "entry rep": new Textline({
                name: "g guard entry rep",
                text: "g guard entry rep answ",
                is_unlocked: false,
                locks_lines: ["entry rep", "entry remind"],
                rewards: {
                    locations: [{location: "Town square"}],
                    locks: {
                        actions: [{dialogue: "gate guard", action: "pay fee"}]
                    }
                },
                display_conditions: {
                    reputation: {Town: 15} //destroy the gang, do both quests at the farm
                },
            }),
        },
        description: "g guard description",
        actions: {
            "pay fee": new DialogueAction({
                action_id: "pay fee",
                is_unlocked: false,
                starting_text: "g guard entry money",
                description: "",
                action_text: "",
                success_text: "g guard entry money answ",
                display_conditions: {
                    money: {
                        number: 15000
                    },
                },
                success_conditions: [{
                    money: {
                        number: 15000,
                        remove: true,
                    },
                }],
                attempt_duration: 0,
                success_chances: [1],
                rewards: {
                    locations: [{location: "Town square"}],
                    locks: {
                        textlines: {
                            "gate guard": ["entry rep", "entry remind"],
                        }
                    }
                },
            }),
        }
    });

    dialogues["town smith"] = new DialogueComponent({
        //dwarf
        name: "town smith",
        description: "town smith description",
        textlines: {
            "hi": new Textline({
                name: "town smith hi",
                text: "town smith hi answ",
                rewards: {
                    textlines: [{dialogue: "town smith", lines: ["teach 1", "trade", "how"]}],
                },
                locks_lines: ["hi"],
            }),
            "how": new Textline({
                name: "town smith how",
                text: "town smith how answ",
                is_unlocked: false,
            }),
            "trade": new Textline({
                name: "town smith trade",
                text: "town smith trade answ",
                rewards: new Rewards({
                    traders: [{trader: "town smith"}],
                }),
                is_unlocked: false,
                locks_lines: ["trade"],
            }),
            "teach 1": new Textline({
                name: "town smith teach 1",
                text: "town smith teach 1 answ",
                rewards: new Rewards({
                    actions: [{location: "Smithy", action: "first test"}],
                }),
                is_unlocked: false,
                locks_lines: ["teach 1"],
            }),

            "teach 2": new Textline({
                //unlocked by action in Smithy
                name: "town smith teach 2",
                text: "town smith teach 2 answ",
                rewards: new Rewards({
                    actions: [{dialogue: "town smith", action: "pay fee"}],
                }),
                is_unlocked: false,
                locks_lines: ["teach 2"],
            }),
            "teach 3": new Textline({
                name: "town smith teach 3",
                text: "town smith teach 3 answ",
                rewards: new Rewards({
                    recipes: [
                        {category: "smelting", subcategory: "items", recipe_id: "Steel ingot"},
                    ],
                    textlines: [{dialogue: "town smith", lines: ["work", "teach 4"]}],
                    locks: {
                        recipes: [
                            {category: "smelting", subcategory: "items", recipe_id: "Steel ingot (inefficient)"},
                        ],
                    },
                }),
                is_unlocked: false,
                locks_lines: ["teach 3"],
            }),
            "work": new Textline({
                name: "town smith work",
                text: "town smith work answ",
                rewards: new Rewards({
                    activities: [{location: "Smithy", activity: "forge work"}],
                }),
                is_unlocked: false,
                locks_lines: ["work"],
            }),
            "teach 4": new Textline({
                name: "town smith teach 4",
                text: "town smith teach 4 answ",
                rewards: new Rewards({
                    actions: [{dialogue: "town smith", action: "learn plate"}],
                }),
                is_unlocked: false,
                locks_lines: ["teach 4"],
            }),
            "teach 5": new Textline({
                name: "town smith teach 5",
                text: "town smith teach 5 answ",
                is_unlocked: false,
                locks_lines: ["teach 5"],
                hide_conditions: condition_sets.registered_adventurer,
            }),
            "teach 6": new Textline({
                name: "town smith teach 6",
                text: "town smith teach 6 answ",
                rewards: new Rewards({
                    actions: [{dialogue: "town smith", action: "learn special"}],
                }),
                is_unlocked: false,
                locks_lines: ["teach 6"],
                display_conditions: condition_sets.registered_adventurer,
            }),
        },
        actions: {
            "pay fee": new DialogueAction({
                action_id: "pay fee",
                is_unlocked: false,
                starting_text: "town smith fee",
                description: "",
                action_text: "",
                success_text: "town smith fee answ",
                display_conditions: {
                    money: {
                        number: 10000
                    },
                },
                success_conditions: [{
                    money: {
                        number: 10000,
                        remove: true,
                    },
                }],
                attempt_duration: 0,
                success_chances: [1],
                rewards: {
                    textlines: [{dialogue: "town smith", lines: ["teach 3"]}],
                },
            }),
            "learn plate": new DialogueAction({
                action_id: "learn plate",
                is_unlocked: false,
                starting_text: "town smith learn plate",
                description: "",
                action_text: "",
                success_text: "town smith learn plate answ",
                success_conditions: [
                    {
                        skills: {
                            "Forging": 14,
                        }
                    },
                    {
                        skills: {
                            "Forging": 22,
                        }
                    }
                ],
                attempt_duration: 0,
                success_chances: [1],
                rewards: {
                    flags: ["is_plate_armor_unlocked"],
                    textlines: [{dialogue: "town smith", lines: ["teach 5", "teach 6"]}],
                },
            }),
        }
    });

    dialogues["suspicious man"] = new DialogueComponent({
        name: "suspicious man",
        getName: function(context){
            if(this.actions["headpat"].isUnlocked()) {
                if(context.is_mofu_mofu_enabled) {
                    return "puppy"; //yeah, whatever
                } else {
                    return "no-longer-suspicious guy"; //both options are fantastic, aren't they?
                }
            } else {
                return this.name;
            }
        },
        getStartingText: function(context){
            return `Talk to the ${this.getName(context)}`;
        },
        textlines: {
            "hello": new Textline({ 
                name: "sus hello",
                text: "sus hello answ",
                rewards: {
                    locations: [{location: "Fight off the assailant"}],
                },
                locks_lines: ["hello"],
            }), 
            "defeated": new Textline({ 
                name: "sus defeated",
                is_unlocked: false,
                text: "sus defeated answ",
                locks_lines: ["defeated"],
                rewards: {
                    textlines: [
                        {dialogue: "suspicious man", lines: ["behave", "situation"]},
                        {dialogue: "gate guard", lines: ["enter 2"]},
                    ],

                    quest_progress: [
                        {quest_id: "Lost memory", task_index: 3},
                    ],

                    locks: {
                        textlines: {"gate guard": ["enter"]},
                    }
                },
            }), 
            "behave": new Textline({ 
                name: "sus behave",
                is_unlocked: false,
                text: "sus behave answ",
                locks_lines: ["defeated"],
                rewards: {
                    textlines: [
                        {dialogue: "suspicious man", lines: ["situation", "boss"]},
                        {dialogue: "gate guard", lines: ["enter 2"]}, //for saves from before
                    ],
                    locks: {
                            textlines: {"gate guard": ["enter"]}, //for saves from before
                    }
                },
            }), 
            "boss": new Textline({ 
                name: "sus boss",
                is_unlocked: false,
                text: "sus boss answ",
                locks_lines: ["boss"],
                rewards: {
                    textlines: [
                        {dialogue: "gate guard", lines: ["enter 2"]},
                    ],
                    locks: {
                        textlines: {"gate guard": ["enter"]},
                    }
                }
            }), 
            "situation": new Textline({
                name: "sus situation",
                is_unlocked: false,
                text: "sus situation answ",
                locks_lines: ["situation"],
                rewards: {
                    textlines: [{dialogue: "suspicious man", lines: ["gang", "boss"]}],
                },
            }),
            "gang": new Textline({
                name: "sus gang",
                is_unlocked: false,
                text: "sus gang answ",
                locks_lines: ["gang", "behave"],
                rewards: {
                    textlines: [{dialogue: "suspicious man", lines: ["gang", "behave 2"]}],
                    locations: [
                        {location: "Gang hideout"},
                    ],
                    quest_progress: [{quest_id: "Light in the darkness", task_index: 0}],
                },
            }),
            "defeated gang": new Textline({
                name: "sus gang defeated",
                is_unlocked: false,
                text: "sus gang defeated answ",
                locks_lines: ["defeated gang"],
                rewards: {
                    textlines: [{dialogue: "suspicious man", lines: ["tricks", "behave 3" ]}],
                    dialogues: ["old woman of the slums"],
                }
            }),
            "behave 2": new Textline({ 
                name: "sus behave 2",
                is_unlocked: false,
                text: "sus behave 2 answ",
                rewards: {
                    textlines: [
                        {dialogue: "gate guard", lines: ["enter 2"]}, //for saves from before
                    ],
                    locks: {
                        textlines: {"gate guard": ["enter"]}, //for saves from before
                    }
                }
            }),
            "behave 3": new Textline({ 
                name: "sus behave 3",
                is_unlocked: false,
                text: "sus behave 3 answ",
                rewards: {
                    textlines: [
                        {dialogue: "suspicious man", lines: ["tricks"]},
                        {dialogue: "gate guard", lines: ["enter 2"]}, //for saves from before
                    ],
                    dialogues: ["old woman of the slums"],
                    actions: [{dialogue: "suspicious man", action: "headpat"}],
                    locks: {
                        textlines: {"gate guard": ["enter"]}, //for saves from before
                    },
                }
            }),
            "tricks": new Textline({ 
                name: "sus tricks",
                is_unlocked: false,
                text: "sus tricks answ",
                rewards: {
                    stances: ["defensive"],
                },
                locks_lines: ["tricks"],
            }),
        }, 
        getDescription: ()=>{
            if(dialogues["suspicious man"].textlines["defeated gang"].isFinished()) {
                return "sus description 2";
            } else {
                return "sus description 1";
            }
        },
        actions: {
            "headpat": new DialogueAction({
                action_id: "headpat",
                is_unlocked: false,
                repeatable: true,
                starting_text: "sus headpat",
                floating_click_effects: ['(* ^ ω ^)	', '<(￣︶￣)>	', '(*≧ω≦*)	', '(ᗒ⩊ᗕ)', '(= ⩊ =)'],
                description: "",
                action_text: "",
                success_text: "sus headpat answ",
                display_conditions: {
                    flags: ["is_mofu_mofu_enabled"],
                },
                attempt_duration: 0,
                success_chances: [1],
            }),
        }
    });

    dialogues["old woman of the slums"] = new DialogueComponent({
        name: "old woman of the slums",
        is_unlocked: false,
        textlines: {
            "hello": new Textline({
                name: "old hello",
                text: "old hello answ",
                locks_lines: ["hello"],
                rewards: {
                    textlines: [{dialogue: "old woman of the slums", lines: ["dinner"]}],
                }
            }),
            "dinner": new Textline({
                name: "old dinner",
                is_unlocked: false,
                text: "old dinner answ",
                locks_lines: ["dinner"],
                rewards: {
                    textlines: [{dialogue: "old woman of the slums", lines: ["ingredients"]}],
                }
            }),
            "ingredients": new Textline({
                name: "old ingredients",
                is_unlocked: false,
                text: "old ingredients answ",
                locks_lines: ["ingredients"],
                rewards: {
                    activities: [{location: "Town outskirts", activity: "herbalism"}],
                }
            }),
        },
        getDescription: ()=>{
            if(dialogues["old woman of the slums"].textlines["hello"].isFinished()) {
                return "old description 2";
            } else {
                return "old description 1";
            }
        }
    });

    dialogues["farm supervisor"] = new DialogueComponent({
        name: "farm supervisor",
        textlines: {
            "hello": new Textline({ 
                name: "sup hello",
                text: "sup hello answ",
                rewards: {
                    textlines: [{dialogue: "farm supervisor", lines: ["things", "work", "animals", "fight", "fight0", "anything"]}],
                },
                locks_lines: ["hello"],
            }),
            "work": new Textline({
                name:"sup work",
                is_unlocked: false,
                text: "sup work answ",
                rewards: {
                    activities: [{location: "Town farms", activity: "fieldwork"}],
                },
                locks_lines: ["work"],
            }),
            "anything": new Textline({
                name: "sup anything",
                is_unlocked: false,
                text: "sup anything answ",
                rewards: {
                    actions: [{dialogue: "farm supervisor", action: "bonemeal1"}],
                    quests: ["Bonemeal delivery"],
                },
                locks_lines: ["anything"],
            }),
            "more bonemeal": new Textline({
                name: "sup bonemeal",
                is_unlocked: false,
                text: "sup bonemeal answ",
                rewards: {
                    actions: [{dialogue: "farm supervisor", action: "bonemeal2"}],
                },
                locks_lines: ["more bonemeal"],
            }),
            "animals": new Textline({
                name: "sup animals",
                is_unlocked: false,
                text: "sup animals answ",
                required_flags: {yes: ["is_gathering_unlocked"]},
                rewards: {
                    activities: [
                        { location: "Town farms", activity: "animal care" },
                        { location: "Town farms", activity: "harvesting" }
                    ],
                },
                locks_lines: ["animals"],
            }),
            "fight0": new Textline({
                name: "sup fight0",
                is_unlocked: false,
                text: "sup fight0 answ",
                required_flags: {no: ["is_strength_proved"]},
                rewards: {
                    quests: ["Ploughs to swords"],
                }
            }),
            "fight": new Textline({
                name: "sup fight",
                is_unlocked: false,
                text: "sup fight answ",
                required_flags: {yes: ["is_strength_proved"]},
                rewards: {
                    actions: [{location: "Forest road", action: "search for boars"}],
                    //locations: [{location: "Forest clearing"}],
                    quests: ["Ploughs to swords"],
                    quest_progress: [{quest_id: "Ploughs to swords", task_index: 0}],
                },
                locks_lines: ["fight"],
            }),
            "things": new Textline({
                is_unlocked: false,
                name: "sup things",
                text: "sup things answ",
                rewards: {
                    textlines: [{dialogue: "farm supervisor", lines: ["animals", "fight", "fight0", "anything"]}],
                }
            }), 
            "defeated boars": new Textline({
                is_unlocked: false,
                name: "sup defeated boars",
                text: "sup defeated boars answ",
                locks_lines: ["defeated boars"],
                rewards: {
                    money: 4000,
                    quest_progress: [{quest_id: "Ploughs to swords", task_index: 1}],
                    textlines: [{dialogue: "farm supervisor", lines: ["troubled", "troubled unavailable"]}],
                }
            }),
            "troubled unavailable": new Textline({
                is_unlocked: false,
                name: "sup troubled unavailable",
                text: "sup troubled unavailable answ",
                locks_lines: ["troubled unavailable"],
                display_conditions: {
                    season: {
                        yes: "Winter",
                    }
                },
            }),
            "troubled": new Textline({
                is_unlocked: false,
                name: "sup troubled",
                text: "sup troubled answ",
                locks_lines: ["troubled", "troubled unavailable"],
                display_conditions: {
                    season: {
                        not: "Winter",
                    }
                },
                rewards: {
                    quest_progress: [{quest_id: "Ploughs to swords", task_index: 2}],
                    actions: [{location: "Town farms", action: "dig for ants 1"}],
                }
            }),
            "eliminated ants": new Textline({
                is_unlocked: false,
                name: "sup eliminated",
                text: "sup eliminated answ",
                locks_lines: ["eliminated ants"],
                rewards: {
                    quest_progress: [{quest_id: "Ploughs to swords", task_index: 3}],
                    //other rewards are from quest itself
                }
            }),
        },
        actions: {
            "bonemeal1": new DialogueAction({
                action_id: "bonemeal1",
                starting_text: "sup deliver",
                description: "",
                action_text: "",
                success_text: "sup deliver answ",
                failure_texts: {
                    unable_to_begin: ["sup deliver not"],
                },
                start_conditions: {
                    items_by_id: {"Bonemeal": {count: 50, remove_on_success: true}},
                },
                attempt_duration: 0,
                success_chances: [1],
                rewards: {
                    quest_progress: [
                        {
                            quest_id: "Bonemeal delivery",
                            task_index: 0
                        }
                    ], 
                    textlines: [{dialogue: "farm supervisor", lines: ["more bonemeal"]}],
                },
            }),
            "bonemeal2": new DialogueAction({
                action_id: "bonemeal2",
                starting_text: "sup deliver 2",
                description: "",
                action_text: "",
                success_text: "sup deliver 2 answ",
                repeatable: true,
                failure_texts: {
                    unable_to_begin: ["sup deliver 2 not"],
                },
                start_conditions: {
                    items_by_id: {"Bonemeal": {count: 50, remove_on_success: true}},
                },
                attempt_duration: 0,
                success_chances: [1],
                rewards: {
                    money: 2500,
                },
            }),
        },
        description: "sup description",
    });

    dialogues["nekomimi proprietress"] = new DialogueComponent({
        name: "proprietress",
        is_unlocked: true,
        description: "nekomimi proprietress description",
        textlines: {
            "hi": new Textline({
                name: "proprietress hi",
                possible_texts: ["proprietress hi answ", "proprietress hi answ cat", "proprietress hi answ dog", "proprietress hi answ rare", "proprietress hi answ mouse"],
                getText: function(context){
                    if(context.character.getBio().race === "nekomimi") {
                        return this.possible_texts[1];
                    } else if(context.character.getBio().race === "inumimi") {
                        return this.possible_texts[2];
                    } else if(context.character.getRaceTags().exotic) {
                        return this.possible_texts[3];
                    } else if(context.character.getBio().race === "nezumimi") {
                        return this.possible_texts[4];
                    } else {
                        return this.possible_texts[0];
                    }
                },
                is_unlocked: true,
                rewards: {
                    textlines: [{dialogue: "nekomimi proprietress", lines: ["offer"]}],
                },
                locks_lines: ["hi"],
            }),
            "offer": new Textline({
                name: "proprietress offer",
                text: "proprietress offer answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "nekomimi proprietress", lines: ["special"]}],
                    traders: [{trader: "nekomimi trader"}],
                },
                locks_lines: ["offer"],
            }),
            "special": new Textline({
                name: "proprietress special",
                text: "proprietress special answ",
                is_unlocked: false,
                rewards: {
                    actions: [{location: "Nekomimi cafe", action: "private time"}],
                },
                locks_lines: ["special"],
            }),
            "something stronger": new Textline({
                name: "proprietress special 2",
                text: "proprietress special 2 answ",
                is_unlocked: false,
                rewards: {
                    actions: [{location: "Nekomimi cafe", action: "private time 2"}, {location: "Nekomimi cafe", action: "private time 2 cat"}],
                },
                locks_lines: ["something stronger"],
            }),
        }
    });

    dialogues["cat cafe owner"] = new DialogueComponent({ 
        //basically a copy of nekomimi cafe, just slightly different descriptions, meant mainly for people playing with fluffy mode off
        name: "Cafe owner",
        is_unlocked: true,
        description: "cat cafe owner description",
        textlines: {
            "hi": new Textline({
                name: "cat cafe hi",
                possible_texts: ["cat cafe hi answ", "cat cafe hi answ cat", "cat cafe hi answ dog"],
                getText: function(context){
                    if(context.character.getBio().race === "nekomimi") {
                        return this.possible_texts[1];
                    } else if(context.character.getBio().race === "inumimi") {
                        return this.possible_texts[2];
                    } else {
                        return this.possible_texts[0];
                    }
                },
                is_unlocked: true,
                rewards: {
                    textlines: [{dialogue: "cat cafe owner", lines: ["offer"]}],
                },
                locks_lines: ["hi"],
            }),
            "offer": new Textline({
                name: "cat cafe offer",
                text: "cat cafe offer answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "cat cafe owner", lines: ["special"]}],
                    traders: [{trader: "nekomimi trader"}],
                },
                locks_lines: ["offer"],
            }),
            "special": new Textline({
                name: "cat cafe special",
                text: "cat cafe special answ",
                is_unlocked: false,
                rewards: {
                    actions: [{location: "Cat cafe", action: "private time"}],
                },
                locks_lines: ["special"],
            }),
            "something stronger": new Textline({
                name: "cat cafe special 2",
                text: "cat cafe special 2 answ",
                is_unlocked: false,
                rewards: {
                    actions: [{location: "Cat cafe", action: "private time 2"}, {location: "Cat cafe", action: "private time 2 cat"}],
                },
                locks_lines: ["something stronger"],
            }),
        }
    });

    dialogues["gallows guard"] = new DialogueComponent({
        name: "guard",
        is_unlocked: true,
        description: "gallows guard description",
        textlines: {
            "hi": new Textline({
                name: "gallows guard hi",
                text: "gallows guard hi answ",
                is_unlocked: true,
                rewards: {
                    textlines: [{dialogue: "gallows guard", lines: ["corpse"]}],
                },
                locks_lines: ["hi"],
            }),
            "corpse": new Textline({
                name: "gallows guard corpse",
                text: "gallows guard corpse answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "gallows guard", lines: ["what now"]}],
                },
                locks_lines: ["corpse"],
            }),
            "what now": new Textline({
                name: "gallows guard what",
                text: "gallows guard what answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "gallows guard", lines: ["hi 2"]}],
                    quest_progress: [
                        {quest_id: "Lost memory", task_index: 4},
                    ],
                    flags: ["does_know_about_ritual"],
                },
                locks_lines: ["what now"],
            }),
            "hi 2": new Textline({
                name: "gallows guard hi 2",
                text: "gallows guard hi 2 answ",
                is_unlocked: false,
            }),
        }
    });

    dialogues["temple priest"] = new DialogueComponent({
        //kitsune
        name: "priest",
        is_unlocked: true,
        description: "temple priest description",
        textlines: {
            "hi": new Textline({
                name: "temple priest hi",
                text: "temple priest hi answ",
                is_unlocked: true,
                rewards: {
                    textlines: [{dialogue: "temple priest", lines: ["services", "memory", "deities"]}],
                },
                locks_lines: ["hi"],
            }),
            "services": new Textline({
                name: "temple priest services",
                text: "temple priest services answ",
                is_unlocked: false,
                rewards: {
                    flags: ["are_temple_blessings_unlocked"], //better this way than direct unlock of a bunch of actions, since they are likely to be expanded
                },
                locks_lines: ["services"],
            }),
            "memory": new Textline({
                name: "temple priest memory",
                text: "temple priest memory answ",
                is_unlocked: false,
                display_conditions: {
                    flags: ["does_know_about_ritual"],
                },
                rewards: new Rewards({
                    quest_progress: [
                        {quest_id: "Lost memory", task_index: 5},
                    ],
                    textlines: [{dialogue: "temple priest", lines: ["remind", "agree"]}],
                }),
                locks_lines: ["memory"],
            }),
            "remind": new Textline({
                name: "temple priest remind",
                text: "temple priest remind answ",
                is_unlocked: false,
                rewards: new Rewards({
                    textlines: [{dialogue: "temple priest", lines: ["services"]}],
                }),
            }),
            "agree": new Textline({
                name: "temple priest agree",
                text: "temple priest agree answ",
                is_unlocked: false,
                display_conditions: {
                    money: {
                        number: 30000
                    },
                },
                start_conditions: [{
                    money: {
                        number: 30000,
                        remove: true,
                    },
                }],
                delayed_rewards: [
                    {
                        delay: 60*24*5,
                        id: "temple_ritual",
                    }
                ],
                locks_lines: ["agree"],
                hide_conditions: {
                    location: "Private alcove",
                },
            }),
            "ready": new Textline({
                name: "temple priest ready",
                text: "temple priest ready answ",
                is_unlocked: false,
                locks_lines: ["remind", "ready"],
                rewards: new Rewards({
                    actions: {dialogue: "temple priest", action: "restore"},
                }),
                hide_conditions: {
                    location: "Private alcove",
                },
            }),
            "fate": new Textline({
                name: "temple priest fate",
                text: "temple priest fate answ",
                is_unlocked: false,
                locks_lines: ["fate"],
                rewards: new Rewards({
                    achievements: "Twisted fate",
                    textlines: [{dialogue: "temple priest", lines: ["fate 2"]}],
                }),
            }),
            "fate 2": new Textline({
                name: "temple priest fate 2",
                text: "temple priest fate 2 answ",
                is_unlocked: false,
            }),
            "deities": new Textline({
                name: "temple priest deities",
                text: "temple priest deities answ",
                is_unlocked: false,
                branches_into: ["keeper", "hunter", "cat", "defender", "healmommy", "breaker"],
                branch_behavior: branch_behaviors.KEEP,
                rewards: {
                    textlines: [{dialogue: "temple priest", lines: ["teach"]}],
                },
            }),
            "keeper": new Textline({
                name: "temple priest keeper",
                text: "temple priest keeper answ",
                is_branch_only: true,
            }),
            "hunter": new Textline({
                name: "temple priest hunter",
                text: "temple priest hunter answ",
                is_branch_only: true,
            }),
            "cat": new Textline({
                name: "temple priest cat",
                text: "temple priest cat answ",
                is_branch_only: true,
            }),
            "defender": new Textline({
                name: "temple priest defender",
                text: "temple priest defender answ",
                is_branch_only: true,
            }),
            "healmommy": new Textline({
                name: "temple priest healmommy",
                text: "temple priest healmommy answ",
                is_branch_only: true,
            }),
            "breaker": new Textline({
                name: "temple priest breaker",
                text: "temple priest breaker answ",
                is_branch_only: true,
            }),
            "teach": new Textline({
                name: "temple priest teach",
                text: "temple priest teach answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "temple priest", lines: ["celibacy", "teach 2"]}],
                },
                locks_lines: ["teach"],
            }),
            "celibacy": new Textline({
                name: "temple priest celibacy",
                text: "temple priest celibacy answ",
                is_unlocked: false,
                locks_lines: ["celibacy"],
            }),
            "teach 2": new Textline({
                name: "temple priest teach 2",
                text: "temple priest teach 2 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "temple priest", lines: ["teach 3"]}],
                    locations: [{location: "Private alcove"}],
                },
                locks_lines: ["teach 2"],
            }),
            "teach 3": new Textline({
                name: "temple priest teach 3",
                text: "temple priest teach 3 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "temple priest", lines: ["lap", "lap refuse", "lap refuse 2"]}],
                },
                locks_lines: ["teach 3"],
                display_conditions: {
                    location: "Private alcove",
                }
            }),
            "lap refuse": new Textline({
                name: "temple priest lap refuse",
                text: "temple priest lap refuse answ",
                is_unlocked: false,
                locks_lines: ["lap refuse", "lap refuse 2"],
                required_flags: {
                    no: ["is_memory_restored"],
                },
                display_conditions: {
                    location: "Private alcove",
                }
            }),
            "lap refuse 2": new Textline({
                name: "temple priest lap refuse",
                text: "temple priest lap refuse 2 answ",
                is_unlocked: false,
                locks_lines: ["lap refuse", "lap refuse 2"],
                required_flags: {
                    yes: ["is_memory_restored"],
                },
                display_conditions: {
                    location: "Private alcove",
                }
            }),
            "lap": new Textline({
                name: "temple priest lap",
                text: "temple priest lap answ",
                is_unlocked: false,
                locks_lines: ["lap refuse", "lap refuse 2"],
                display_conditions: {
                    location: "Private alcove",
                },
                branches_into: ["gods", "good", "world", "clergy"],
                dialogue_return_text: "temple priest un-lap",
            }),
            "gods": new Textline({
                name: "temple priest gods",
                text: "temple priest gods answ",
                is_unlocked: true,
                is_branch_only: true,
            }),
            "good": new Textline({
                name: "temple priest good",
                text: "temple priest good answ",
                is_unlocked: true,
                is_branch_only: true,
            }),
            "world": new Textline({
                name: "temple priest world",
                text: "temple priest world answ",
                is_unlocked: true,
                is_branch_only: true,
            }),
            "clergy": new Textline({
                name: "temple priest clergy",
                text: "temple priest clergy answ",
                is_unlocked: true,
                is_branch_only: true,
            }),
        },
        actions: {
            "memory ritual": new DialogueAction({
                action_id: "memory ritual",
                starting_text: "temple priest restore",
                description: "",
                action_text: "",
                success_text: "temple priest restore answ",
                repeatable: false,
                is_unlocked: false,
                attempt_duration: 15,
                success_chances: [1],
                rewards: new Rewards({
                    quest_progress: [
                        {quest_id: "Lost memory", task_index: 6},
                    ],
                    textlines: [{dialogue: "temple priest", lines: ["fate"]}],
                    flags: ["is_memory_restored"],
                }),
            }),
        }
    });

    dialogues["rat 1"] = new DialogueComponent({
        name: "Strange short person",
        is_unlocked: true,
        description: "rat 1 description",
        textlines: {
            "who": new Textline({
                name: "rat 1 who",
                text: "rat 1 who answ",
                is_unlocked: true,
                locks_lines: ["who"],
                rewards: new Rewards({
                    actions: [{dialogue: "rat 1", action: "expose rat"}],
                }),
            }),
        },
        actions: {
            "expose rat": new DialogueAction({
                action_id: "expose rat",
                starting_text: "rat 1 expose",
                description: "",
                action_text: "",
                success_text: "rat 1 expose answ",
                repeatable: false,
                is_unlocked: false,
                attempt_duration: 0,
                success_chances: [1],
                rewards: new Rewards({
                    skill_xp: {
                        Perception: 100,
                    },
                    textlines: [{dialogue: "rat 2", lines: ["who"], skip_message: true}],
                }),
            }),
        }
    });
    dialogues["rat 2"] = new DialogueComponent({
        name: "Strange short person",
        is_unlocked: true,
        description: "rat 1 description",
        textlines: {
            "who": new Textline({
                name: "rat 1 who",
                text: "rat 1 who answ",
                is_unlocked: false,
                locks_lines: ["who"],
                rewards: new Rewards({
                    actions: [{dialogue: "rat 2", action: "expose rat"}],
                }),
            }),
        },
        actions: {
            "expose rat": new DialogueAction({
                action_id: "expose rat",
                starting_text: "rat 1 expose",
                description: "",
                action_text: "",
                success_text: "rat 1 expose answ",
                repeatable: false,
                is_unlocked: false,
                attempt_duration: 0,
                success_chances: [1],
                rewards: new Rewards({
                    skill_xp: {
                        Perception: 150,
                    },
                    textlines: [{dialogue: "rat 3", lines: ["who"], skip_message: true}],
                }),
            }),
        }
    });
    dialogues["rat 3"] = new DialogueComponent({
        name: "Strange short person",
        is_unlocked: true,
        description: "rat 1 description",
        textlines: {
            "who": new Textline({
                name: "rat 1 who",
                text: "rat 1 who answ",
                is_unlocked: false,
                locks_lines: ["who"],
                rewards: new Rewards({
                    actions: [{dialogue: "rat 3", action: "expose rat"}],
                }),
            }),
        },
        actions: {
            "expose rat": new DialogueAction({
                action_id: "expose rat",
                starting_text: "rat 1 expose",
                description: "",
                action_text: "",
                success_text: "rat 1 expose answ",
                repeatable: false,
                is_unlocked: false,
                attempt_duration: 0,
                success_chances: [1],
                rewards: new Rewards({
                    skill_xp: {
                        Perception: 200,
                    },
                    textlines: [{dialogue: "rat 4", lines: ["who"], skip_message: true}],
                }),
            }),
        }
    });
    dialogues["rat 4"] = new DialogueComponent({
        name: "Strange tall person",
        is_unlocked: true,
        description: "rat last description",
        textlines: {
            "who": new Textline({
                name: "rat 1 who",
                text: "rat 1 who answ",
                is_unlocked: false,
                locks_lines: ["who"],
                rewards: new Rewards({
                    actions: [{dialogue: "rat 4", action: "expose rat"}],
                }),
            }),
        },
        actions: {
            "expose rat": new DialogueAction({
                action_id: "expose rat",
                starting_text: "rat last expose",
                description: "",
                action_text: "",
                success_text: "rat last expose answ",
                repeatable: false,
                is_unlocked: false,
                attempt_duration: 0,
                success_chances: [1],
                rewards: new Rewards({
                    skill_xp: {
                        Perception: 250,
                    },
                    achievements: ["Rats in trenchcoats"],
                }),
            }),
        }
    });


    dialogues["swampland chief"] = new DialogueComponent({
        //lizard like everyone in triber, aggressive and proud
        name: "swampland chief",
        textlines: {
            "swampchief meet": new Textline({
                name: "swampchief meet",
                text: "swampchief meet answ",
                is_unlocked: true,
                rewards: {
                    textlines: [{dialogue: "swampland chief", lines: ["swampchief explain"]}],
                },
                locks_lines: ["swampchief meet"],
            }),
            "swampchief explain": new Textline({
                name: "swampchief explain",
                text: "swampchief explain answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland chief", lines: ["swampchief help"]}],
                },
                locks_lines: ["swampchief explain"],
            }),
            "swampchief help": new Textline({
                name: "swampchief help",
                text: "swampchief help answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland chief", lines: ["swampchief mid help"]}],
                    dialogues: ["swampland cook"],
                    quest_progress: [{quest_id: "In Times of Need", task_index: 0}],
                },
                locks_lines: ["swampchief help"],
            }),
            "swampchief mid help": new Textline({
                name: "swampchief mid help",
                text: "swampchief mid help answ",
                is_unlocked: false,
            }),
            "swampchief report": new Textline({
                name: "swampchief report",
                text: "swampchief report answ",
                is_unlocked: false,
                display_conditions: {
                    reputation: {Village: 50},
                }, 
                rewards: {
                    textlines: [{dialogue: "swampland chief", lines: ["swampchief confirm"]}],
                },
                locks_lines: ["swampchief report","swampchief mid help"],
            }),
            "swampchief confirm": new Textline({
                name: "swampchief confirm",
                text: "swampchief confirm answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland chief", lines: ["swampchief accept"]}],
                },
                locks_lines: ["swampchief confirm"],
            }),
            "swampchief accept": new Textline({
                name: "swampchief accept",
                text: "swampchief accept answ",
                is_unlocked: false,
                rewards: {
                    quest_progress: [{quest_id: "In Times of Need", task_index: 10}],   //finishes the quest
                    textlines: [{dialogue: "swampland chief", lines: ["swampchief generic"]}],
                    locations: [{location: "Longhouse"}],
                    items: ["Snake fang ring"],
                    //traders: [{trader: "swampland trader 2"}], //no longer exists, instead items unlocked in trader by finishing the quest
                    crafting: ["Swampland tribe"],
                    locks: {
                        //traders: ["swampland trader"],
                    },
                },
                locks_lines: ["swampchief accept"],
            }),
            "swampchief generic": new Textline({
                name: "swampchief generic",
                text: "swampchief generic answ",
                is_unlocked: false,
            }),
        },
        getDescription: ()=>{
            if(dialogues["swampland chief"].textlines["swampchief confirm"].isFinished()) {
                return "swampchief description 3";
            } else if (dialogues["swampland chief"].textlines["swampchief help"].isFinished()) {
                return "swampchief description 2";
            } else {
                return "swampchief description 1";
            }}
    });
    dialogues["swampland cook"] = new DialogueComponent({
        //lizard, an outlander to the tribe. Slips foreign terms in dialogue. Speaks in odd, short sentences ending with exclamation marks
        name: "swampland cook",
        is_unlocked: false,
        textlines: {
            "swampcook greeting1": new Textline({
                name: "swampcook greeting1",
                text: "swampcook greeting1 answ",
                is_unlocked: true,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook greeting2", "swampcook obaru"]},
                ]
            },
                locks_lines: ["swampcook greeting1"],
            }),
            "swampcook greeting2": new Textline({
                name: "swampcook greeting2",
                text: "swampcook greeting2 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland cook", lines: ["swampcook help"]}]
                },
                locks_lines: ["swampcook greeting2"],
            }),
            "swampcook help": new Textline({
                name: "swampcook help",
                text: "swampcook help answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook sosso"]},
                    ],
                    actions: [
                        {dialogue: "swampland cook", action: "swampcook deliver"}
                    ],
                    quest_progress: [{quest_id: "In Times of Need", task_index: 1}],
                },
                locks_lines: ["swampcook help"],
            }),
            "swampcook know": new Textline({
                name: "swampcook know",
                text: "swampcook know answ",
                is_unlocked: false,
                rewards: {
                    textlines:[
                        {dialogue: "swampland cook", lines: ["swampcook yeslore", "swampcook nolore"]},
                    ]
                },
                locks_lines: ["swampcook know"],
            }),
            "swampcook yeslore": new Textline({
                name: "swampcook yeslore",
                text: "swampcook yeslore answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook history", "swampcook surround", "swampcook chief", "swampcook people"]},
                    ],
                    recipes: [
                        {category: "cooking", subcategory: "items", recipe_id: "Alligator jerky"},
                        {category: "cooking", subcategory: "items", recipe_id: "Turtle jerky"},
                        {category: "cooking", subcategory: "items", recipe_id: "Snake jerky"},
                        {category: "cooking", subcategory: "items", recipe_id: "Swampland skewer"},
                    ],
                },
                locks_lines: ["swampcook yeslore", "swampcook nolore"],
            }),
            "swampcook history": new Textline({
                name: "swampcook history",
                text: "swampcook history answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook history1", "swampcook historyend"]},
                    ]
                },
                locks_lines: ["swampcook history"],
            }),
            "swampcook history1": new Textline({
                name: "swampcook history1",
                text: "swampcook history1 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook history2"]}
                    ]
                },
                locks_lines: ["swampcook history1"],
            }),
            "swampcook history2": new Textline({
                name: "swampcook history2",
                text: "swampcook history2 answ",
                is_unlocked: false,
                rewards: {textlines: [
                    {dialogue: "swampland cook", lines: ["swampcook history3"]}
                ]
            },
                locks_lines: ["swampcook history2"],
            }),
            "swampcook history3": new Textline({
                name: "swampcook history3",
                text: "swampcook history3 answ",
                is_unlocked: false,
                locks_lines: ["swampcook history3"],
            }),
            "swampcook historyend": new Textline({
                name: "swampcook historyend",
                text: "swampcook historyend answ",
                is_unlocked: false,
                locks_lines: ["swampcook history1", "swampcook history2", "swampcook history3", "swampcook historyend"],
            }),
            "swampcook surround": new Textline({
                name: "swampcook surround",
                text: "swampcook surround answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook surround1", "swampcook surround2", "swampcook surround3", "swampcook surround4", "swampcook surroundend"]},
                    ]
                },
                locks_lines: ["swampcook surround"],
            }),
            "swampcook surround1": new Textline({
                name: "swampcook surround1",
                text: "swampcook surround1 answ",
                is_unlocked: false,
                locks_lines: ["swampcook surround1"],
            }),
            "swampcook surround2": new Textline({
                name: "swampcook surround2",
                text: "swampcook surround2 answ",
                is_unlocked: false,
                locks_lines: ["swampcook surround2"],
            }),
            "swampcook surround3": new Textline({
                name: "swampcook surround3",
                text: "swampcook surround3 answ",
                is_unlocked: false,
                locks_lines: ["swampcook surround3"],
            }),
            "swampcook surround4": new Textline({
                name: "swampcook surround4",
                text: "swampcook surround4 answ",
                is_unlocked: false,
                locks_lines: ["swampcook surround4"],
            }),
            "swampcook surroundend": new Textline({
                name: "swampcook surroundend",
                text: "swampcook surroundend answ",
                is_unlocked: false,
                locks_lines: ["swampcook surround1", "swampcook surround2", "swampcook surround3", "swampcook surround4", "swampcook surroundend"],
            }),
            "swampcook chief": new Textline({
                name: "swampcook chief",
                text: "swampcook chief answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook chief1", "swampcook chiefend"]},
                    ]
                },
                locks_lines: ["swampcook chief"],
            }),
            "swampcook chief1": new Textline({
                name: "swampcook chief1",
                text: "swampcook chief1 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland cook", lines: ["swampcook chief2"]}]
                },
                locks_lines: ["swampcook chief1"],
            }),
            "swampcook chief2": new Textline({
                name: "swampcook chief2",
                text: "swampcook chief2 answ",
                is_unlocked: false,
                rewards: {
                        textlines: [{dialogue: "swampland cook", lines: ["swampcook chief3"]}]
                },
                locks_lines: ["swampcook chief2"],
            }),
            "swampcook chief3": new Textline({
                name: "swampcook chief3",
                text: "swampcook chief3 answ",
                is_unlocked: false,
                locks_lines: ["swampcook chief3"],
            }),
            "swampcook chiefend": new Textline({
                name: "swampcook chiefend",
                text: "swampcook chiefend answ",
                is_unlocked: false,
                locks_lines: ["swampcook chief1", "swampcook chief2", "swampcook chief3", "swampcook chiefend"],
            }),
            "swampcook people": new Textline({
                name: "swampcook people",
                text: "swampcook people answ",
                is_unlocked: false,
                rewards: {textlines: [
                    {dialogue: "swampland cook", lines: ["swampcook cook","swampcook trader", "swampcook fangs"]},
                ]
            },
                locks_lines: ["swampcook people"],
            }),
            "swampcook cook": new Textline({
                name: "swampcook cook",
                text: "swampcook cook answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland cook", lines: ["swampcook cook2"]}]
                },
                locks_lines: ["swampcook cook"],
            }),
            "swampcook cook2": new Textline({
                name: "swampcook cook2",
                text: "swampcook cook2 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland cook", lines: ["swampcook zalgo"]}]
                },
                locks_lines: ["swampcook cook2"],
            }),
            "swampcook trader": new Textline({
                name: "swampcook trader",
                text: "swampcook trader answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook trader1", "swampcook traderend"]},
                    ]
                },
                locks_lines: ["swampcook trader"],
            }),
            "swampcook trader1": new Textline({
                name: "swampcook trader1",
                text: "swampcook trader1 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland cook", lines: ["swampcook trader2"]}]
                },
                locks_lines: ["swampcook trader1"],
            }),
            "swampcook trader2": new Textline({
                name: "swampcook trader2",
                text: "swampcook trader2 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland cook", lines: ["swampcook trader3"]}]
                },
                locks_lines: ["swampcook trader2"],
            }),
            "swampcook trader3": new Textline({
                name: "swampcook trader3",
                text: "swampcook trader3 answ",
                is_unlocked: false,
                locks_lines: ["swampcook trader3"],
            }),
            "swampcook traderend": new Textline({
                name: "swampcook traderend",
                text: "swampcook traderend answ",
                is_unlocked: false,
                locks_lines: ["swampcook trader1", "swampcook trader2", "swampcook trader3", "swampcook traderend"],
            }),
            "swampcook fangs": new Textline({
                name: "swampcook fangs",
                text: "swampcook fangs answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook tailor", "swampcook tanner", "swampcook peopleend"]},
                    ]
                },
                locks_lines: ["swampcook fangs"],
            }),
            "swampcook tailor": new Textline({
                name: "swampcook tailor",
                text: "swampcook tailor answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook tailor1", "swampcook tailorend"]},
                    ],
                },
                locks_lines: ["swampcook tailor"],
            }),
            "swampcook tailor1": new Textline({
                name: "swampcook tailor1",
                text: "swampcook tailor1 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland cook", lines: ["swampcook tailor2"]}],
                },
                locks_lines: ["swampcook tailor1"],
            }),
            "swampcook tailor2": new Textline({
                name: "swampcook tailor2",
                text: "swampcook tailor2 answ",
                is_unlocked: false,
                locks_lines: ["swampcook tailor2"],
            }),
            "swampcook tailorend": new Textline({
                name: "swampcook tailorend",
                text: "swampcook tailorend answ",
                is_unlocked: false,
                locks_lines: ["swampcook tailor1", "swampcook tailor2", "swampcook tailorend"],
            }),
            "swampcook tanner": new Textline({
                name: "swampcook tanner",
                text: "swampcook tanner answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook tanner1", "swampcook tannerend"]},
                    ]
                },
                locks_lines: ["swampcook tanner"],
            }),
            "swampcook tanner1": new Textline({
                name: "swampcook tanner1",
                text: "swampcook tanner1 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland cook", lines: ["swampcook tanner2"]}]
                },
                locks_lines: ["swampcook tanner1"],
            }),
            "swampcook tanner2": new Textline({
                name: "swampcook tanner2",
                text: "swampcook tanner2 answ",
                is_unlocked: false,
                locks_lines: ["swampcook tanner2"],
            }),
            "swampcook tannerend": new Textline({
                name: "swampcook tannerend",
                text: "swampcook tannerend answ",
                is_unlocked: false,
                locks_lines: ["swampcook tanner1", "swampcook tanner2", "swampcook tannerend"],
            }),
            "swampcook peopleend": new Textline({
                name: "swampcook peopleend",
                text: "swampcook peopleend answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook whycrab", "swampcook tumana"]},
                    ], 
                    dialogues: ["swampland tailor"],
                    quest_progress: [{quest_id: "In Times of Need", task_index: 3}],
                },
                locks_lines: ["swampcook history", "swampcook history1", "swampcook history2", "swampcook history3", "swampcook historyend", "swampcook surround",  "swampcook surround1", "swampcook surround2", "swampcook surround3", "swampcook surround4", "swampcook surroundend", "swampcook chief", "swampcook chief1", "swampcook chief2", "swampcook chief3", "swampcook chiefend", "swampcook people", "swampcook cook", "swampcook cook2", "swampcook trader", "swampcook trader1", "swampcook trader2", "swampcook trader3", "swampcook traderend", "swampcook tailor",  "swampcook tailor1", "swampcook tailor2", "swampcook tailorend", "swampcook tanner", "swampcook tanner1", "swampcook tanner2", "swampcook tannerend", "swampcook peopleend"], //should close all previous dialogue trees
            }),
            "swampcook whycrab": new Textline({
                name: "swampcook whycrab",
                text: "swampcook whycrab answ",
                is_unlocked: false,
                rewards: {textlines: [
                    {dialogue: "swampland cook", lines: ["swampcook whycrabpress", "swampcook whycrabdrop"]},
                ]
            },
                locks_lines: ["swampcook whycrab"],
            }),
            "swampcook whycrabpress": new Textline({
                name: "swampcook whycrabpress",
                text: "swampcook whycrabpress answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland cook", lines: ["swampcook liked"]}]
                },
                locks_lines: ["swampcook whycrabpress", "swampcook whycrabdrop"],
            }),
            "swampcook whycrabdrop": new Textline({
                name: "swampcook whycrabdrop",
                text: "swampcook whycrabdrop answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland cook", lines: ["swampcook liked"]}]
                },
                locks_lines: ["swampcook whycrabpress", "swampcook whycrabdrop"],
            }),
            "swampcook nolore": new Textline({
                name: "swampcook nolore",
                text: "swampcook nolore answ",
                is_unlocked: false,
                rewards: {
                    textlines:[
                        {dialogue: "swampland cook", lines: ["swampcook liked", "swampcook tumana", "swampcook noloreteach"]},
                    ],
                    dialogues: ["swampland tailor"],
                    quest_progress: [{quest_id: "In Times of Need", task_index: 3}],
                },
                locks_lines: ["swampcook yeslore", "swampcook nolore"]
            }),
            "swampcook liked": new Textline({
                name: "swampcook liked",
                text: "swampcook liked answ",
                is_unlocked: false,
                rewards: {textlines: [{dialogue: "swampland cook", lines: ["swampcook menaka"]}]
            },
            }),
            "swampcook noloreteach": new Textline({
                name: "swampcook noloreteach",
                text: "swampcook noloreteach answ",
                is_unlocked: false,
                rewards: {
                    recipes: [
                        {category: "cooking", subcategory: "items", recipe_id: "Alligator jerky"},
                        {category: "cooking", subcategory: "items", recipe_id: "Turtle jerky"},
                        {category: "cooking", subcategory: "items", recipe_id: "Snake jerky"},
                        {category: "cooking", subcategory: "items", recipe_id: "Swampland skewer"},
                    ],
                },  
                locks_lines: ["swampcook noloreteach"],
            }),
            "swampcook obaru": new Textline({
                name: "swampcook obaru",
                text: "swampcook obaru answ",
                is_unlocked: false,
                locks_lines: ["swampcook obaru"],
            }),
            "swampcook kazoku": new Textline({
                name: "swampcook kazoku",
                text: "swampcook kazoku answ",
                is_unlocked: false,
                locks_lines: ["swampcook kazoku"],
            }),
            "swampcook sosso": new Textline({
                name: "swampcook sosso",
                text: "swampcook sosso answ",
                is_unlocked: false,
                locks_lines: ["swampcook sosso"],
            }),
            "swampcook zalgo": new Textline({
                name: "swampcook zalgo",
                text: "swampcook zalgo answ",
                is_unlocked: false,
                locks_lines: ["swampcook zalgo"],
            }),
            "swampcook menaka": new Textline({
                name: "swampcook menaka",
                text: "swampcook menaka answ",
                is_unlocked: false,
            }),
            "swampcook tumana": new Textline({
                name: "swampcook tumana",
                text: "swampcook tumana answ",
                is_unlocked: false,
                locks_lines: ["swampcook tumana"],
            }),
        },
        actions: {
            "swampcook deliver": new DialogueAction({
                action_id: "swampcook deliver",
                starting_text: "swampcook deliver",
                description: "",
                action_text: "",
                success_text: "swampcook deliver answ",
                repeatable: false,
                failure_texts: {
                    unable_to_begin: ["swampcook deliver not"],
                },
                start_conditions: {
                    items_by_id: {"Crab meat": {count: 60, remove_on_success: true}},
                },
                attempt_duration: 0,
                success_chances: [1],
                rewards: {
                    quest_progress: [{quest_id: "In Times of Need", task_index: 2}],
                    textlines: [
                        {dialogue: "swampland cook", lines: ["swampcook know", "swampcook kazoku"]},
                    ],
                    locks: {
                        textlines: {"swampland chief": ["swampchief mid help"]},
                    }
                },
                locks_lines: ["swampcook deliver", "swampcook obaru"],
            }),
        },
        getDescription: ()=>{
            if(dialogues["swampland cook"].actions["swampcook deliver"].isFinished()) {
                return "swampcook description 3";
            } else if (dialogues["swampland cook"].textlines["swampcook help"].isFinished()) {
                return "swampcook description 2";
            } else {
                return "swampcook description 1";
            }}
    });
    dialogues["swampland tailor"] = new DialogueComponent({
        //lizard, speaks in verbose diatribes
        name: "swampland tailor",
        is_unlocked: false,
        textlines: {
            "swamptailor interrupt": new Textline({ // moves forward
                name: "swamptailor interrupt",
                text: "swamptailor interrupt answ",
                is_unlocked: true,
                rewards: {
                    textlines: [{dialogue: "swampland tailor", lines: ["swamptailor cookword"]}],
                },
                locks_lines: ["swamptailor interrupt", "swamptailor listen1", "swamptailor listen2", "swamptailor listen3", "swamptailor listen4", "swamptailor listen5", "swamptailor listen6", "swamptailor listen7", "swamptailor listen8"],
            }),
            "swamptailor listen1": new Textline({
                name: "swamptailor listen1",
                text: "swamptailor listen1 answ",
                is_unlocked: true,
                rewards: {
                    textlines: [{dialogue: "swampland tailor", lines: ["swamptailor listen2"]}],
                },
                locks_lines: ["swamptailor listen1"],
            }),
            "swamptailor listen2": new Textline({
                name: "swamptailor listen2",
                text: "swamptailor listen2 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland tailor", lines: ["swamptailor listen3"]}],
                },
                locks_lines: ["swamptailor listen2"],
            }),
            "swamptailor listen3": new Textline({
                name: "swamptailor listen3",
                text: "swamptailor listen3 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland tailor", lines: ["swamptailor listen4"]}],
                },
                locks_lines: ["swamptailor listen3"],
            }),
            "swamptailor listen4": new Textline({
                name: "swamptailor listen4",
                text: "swamptailor listen4 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland tailor", lines: ["swamptailor listen5"]}],
                },
                locks_lines: ["swamptailor listen4"],
            }),
            "swamptailor listen5": new Textline({
                name: "swamptailor listen5",
                text: "swamptailor listen5 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland tailor", lines: ["swamptailor listen6"]}],
                },
                locks_lines: ["swamptailor listen5"],
            }),
            "swamptailor listen6": new Textline({
                name: "swamptailor listen6",
                text: "swamptailor listen6 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland tailor", lines: ["swamptailor listen7"]}],
                },
                locks_lines: ["swamptailor listen6"],
            }),
            "swamptailor listen7": new Textline({
                name: "swamptailor listen7",
                text: "swamptailor listen7 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland tailor", lines: ["swamptailor listen8"]}],
                },
                locks_lines: ["swamptailor listen7"],
            }),
            "swamptailor listen8": new Textline({
                name: "swamptailor listen8",
                text: "swamptailor listen8 answ",
                is_unlocked: false,
                locks_lines: ["swamptailor listen8"],
            }),
            "swamptailor cookword": new Textline({
                name: "swamptailor cookword",
                text: "swamptailor cookword answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland tailor", lines: ["swamptailor help"]}],
                },
                locks_lines: ["swamptailor cookword"],
            }),
            "swamptailor help": new Textline({
                name: "swamptailor help",
                text: "swamptailor help answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland tailor", lines: ["swamptailor flax"]}],
                },
                locks_lines: ["swamptailor help"],
            }),
            "swamptailor flax": new Textline({
                name: "swamptailor flax",
                text: "swamptailor flax answ",
                is_unlocked: false,
                rewards: {
                    actions: [{dialogue: "swampland tailor", action: "swamptailor deliver"}],
                    activities: [{location: "Riverbank", activity: "herbalism"}],
                    quest_progress: [{quest_id: "In Times of Need", task_index: 4}],
                },
                locks_lines: ["swamptailor flax"],
            }),
            "swamptailor liked": new Textline({
                name: "swamptailor liked",
                text: "swamptailor liked answ",
                is_unlocked: false,
            }),
        },
        actions: {
            "swamptailor deliver": new DialogueAction({
                action_id: "swamptailor deliver",
                starting_text: "swamptailor deliver",
                description: "",
                action_text: "",
                success_text: "swamptailor deliver answ",
                repeatable: false,
                failure_texts: {
                    unable_to_begin: ["swamptailor deliver not"],
                },
                start_conditions: {
                    items_by_id: {"Flax": {count: 200, remove_on_success: true}},
                },
                attempt_duration: 0,
                success_chances: [1],
                rewards: {
                    quest_progress: [{quest_id: "In Times of Need", task_index: 5}], 
                    textlines: [{dialogue: "swampland tailor", lines: ["swamptailor liked"]}],
                    recipes: [{category: "crafting", subcategory: "items", recipe_id: "Linen cloth"}],
                    dialogues: ["swampland tanner"],
                },
            }),
        },
        getDescription: ()=>{
            if(dialogues["swampland tailor"].actions["swamptailor deliver"].isFinished()) {
                return "swamptailor description 3";
            } else if (dialogues["swampland tailor"].textlines["swamptailor interrupt"].isFinished()) {
                return "swamptailor description 2";
            } else {
                return "swamptailor description 1";
            }}
    });
    dialogues["swampland tanner"] = new DialogueComponent({
        //lizard, speaks in short sentences
        name: "swampland tanner",
        is_unlocked: false,
        textlines: {
            "swamptanner unknown": new Textline({
                name: "swamptanner unknown",
                text: "swamptanner unknown answ",
                is_unlocked: true,
                rewards: {
                    textlines: [{dialogue: "swampland tanner", lines: ["swamptanner help"]}],
                },
                locks_lines: ["swamptanner unknown"],
            }),
            "swamptanner help": new Textline({
                name: "swamptanner help",
                text: "swamptanner help answ",
                is_unlocked: false,
                rewards: {
                    quest_progress: [{quest_id: "In Times of Need", task_index: 6}], 
                    actions: [{dialogue: "swampland tanner", action: ["swamptanner deliver 1"]}],
                },
                locks_lines: ["swamptanner help"],
            }),
            "swamptanner known": new Textline({
                name: "swamptanner known",
                text: "swamptanner known answ",
                is_unlocked: false,
                rewards: {
                    quest_progress: [{quest_id: "In Times of Need", task_index: 8}], 
                    actions: [{dialogue: "swampland tanner", action: ["swamptanner deliver 2"]}],
                },
                locks_lines: ["swamptanner known"],
            }),
            "swamptanner liked": new Textline({
                name: "swamptanner liked",
                text: "swamptanner liked answ",
                is_unlocked: false,
            }),
        },
        actions: {
            "swamptanner deliver 1": new DialogueAction({
                action_id: "swamptanner deliver 1",
                starting_text: "swamptanner deliver 1",
                description: "",
                action_text: "",
                success_text: "swamptanner deliver 1 answ",
                repeatable: false,
                failure_texts: {
                    unable_to_begin: ["swamptanner deliver 1 not"],
                },
                start_conditions: {
                    items_by_id: {"Alligator skin": {count: 60, remove_on_success: true}},
                },
                attempt_duration: 0,
                success_chances: [1],
                rewards: {
                    quest_progress: [{quest_id: "In Times of Need", task_index: 7}], 
                    textlines: [{dialogue: "swampland tanner", lines: ["swamptanner known"]}],
                },
            }),
            "swamptanner deliver 2": new DialogueAction({
                action_id: "swamptanner deliver 2",
                starting_text: "swamptanner deliver 2",
                description: "",
                action_text: "",
                success_text: "swamptanner deliver 2 answ",
                repeatable: false,
                failure_texts: {
                    unable_to_begin: ["swamptanner deliver 2 not"],
                },
                start_conditions: {
                    items_by_id: {"Giant snake skin": {count: 60, remove_on_success: true}},
                },
                attempt_duration: 0,
                success_chances: [1],
                rewards: {
                    quest_progress: [{quest_id: "In Times of Need", task_index: 9}],
                    textlines: [{dialogue: "swampland tanner", lines: ["swamptanner liked"]}, {dialogue: "swampland chief", lines: ["swampchief report"]}],
                    recipes: [
                        {category: "butchering", subcategory: "items", recipe_id: "Piece of alligator leather"},
                        {category: "butchering", subcategory: "items", recipe_id: "Piece of snakeskin leather"},
                        {category: "butchering", subcategory: "items", recipe_id: "Turtle shellplate"},
                    ],
                    locks: {
                        textlines: {"swampland chief": ["swampchief mid help"]},
                    }
                },
            }),
        },
        getDescription: ()=>{ 
            if(dialogues["swampland tanner"].actions["swamptanner deliver 2"].isFinished()) {
                return "swamptanner description 3";
            } else if (dialogues["swampland tanner"].actions["swamptanner deliver 1"].isFinished()) {
                return "swamptanner description 2";
            } else {
                return "swamptanner description 1";
            }}
    });

	dialogues["swampland scout"] = new DialogueComponent({
        //lizard, speaks in rambling run-on sentences with long pauses
        name: "swampland scout",
        textlines: {
            "swampscout meet": new Textline({
                name: "swampscout meet",
                text: "swampscout meet answ",
                is_unlocked: true,
                rewards: {
                    textlines: [{dialogue: "swampland scout", lines: ["swampscout lore1"]}],
                },
                locks_lines: ["swampscout meet"],
            }),
            "swampscout lore1": new Textline({
                name: "swampscout lore1",
                text: "swampscout lore1 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland scout", lines: ["swampscout lore2"]}],
                },
                locks_lines: ["swampscout lore1"],
            }),
            "swampscout lore2": new Textline({
                name: "swampscout lore2",
                text: "swampscout lore2 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland scout", lines: ["swampscout lore3"]}],
                },
                locks_lines: ["swampscout lore2"],
            }),
            "swampscout lore3": new Textline({
                name: "swampscout lore3",
                text: "swampscout lore3 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland scout", lines: ["swampscout lore4"]}],
                },
                locks_lines: ["swampscout lore3"],
            }),
            "swampscout lore4": new Textline({
                name: "swampscout lore4",
                text: "swampscout lore4 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland scout", lines: ["swampscout lore5"]}],
                },
                locks_lines: ["swampscout lore4"],
            }),
            "swampscout lore5": new Textline({
                name: "swampscout lore5",
                text: "swampscout lore5 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland scout", lines: ["swampscout lore6"]}],
                },
                locks_lines: ["swampscout lore5"],
            }),
            "swampscout lore6": new Textline({
                name: "swampscout lore6",
                text: "swampscout lore6 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland scout", lines: ["swampscout lore7"]}],
                },
                locks_lines: ["swampscout lore6"],
            }),
            "swampscout lore7": new Textline({
                name: "swampscout lore7",
                text: "swampscout lore7 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [{dialogue: "swampland scout", lines: ["swampscout lore8"]}],
                },
                locks_lines: ["swampscout lore7"],
            }),
            "swampscout lore8": new Textline({
                name: "swampscout lore8",
                text: "swampscout lore8 answ",
                is_unlocked: false,
                rewards: {
                    textlines: [
                        {dialogue: "swampland scout", lines: ["swampscout generic"]},
                        {dialogue: "swampland scout", lines: ["swampscout foraging"]}
                    ],
                },
                locks_lines: ["swampscout lore8"],
            }),
            "swampscout generic": new Textline({
                name: "swampscout generic",
                text: "swampscout generic answ",
                is_unlocked: false,
                rewards: {
                    actions: [
                        {dialogue: "swampland scout", action: ["swampscout help"]},
                    ],
                },
            }),
            "swampscout foraging": new Textline({
                name: "swampscout foraging",
                text: "swampscout foraging answ",
                is_unlocked: false,
                rewards: {
                    actions: [{location: "Longhouse", action: "learn forage"}],
                },
                locks_lines: ["swampscout foraging"],
            }),
        },
        actions: {
            "swampscout help": new DialogueAction({
                action_id: "swampscout help",
                starting_text: "swampscout help",
                description: "",
                action_text: "",
                success_text: "swampscout help answ",
                repeatable: false,
                failure_texts: {
                    unable_to_begin: ["swampscout help not"],
                },
                start_conditions: {
                    items_by_id: {"Healing potion": {count: 1, remove_on_success: true}},
                },
                attempt_duration: 0,
                success_chances: [1],
            }),
        },
        getDescription: ()=>{
            if(dialogues["swampland scout"].actions["swampscout help"].isFinished()) {
                return "swampscout description 4";
            } else if (dialogues["swampland scout"].textlines["swampscout foraging"].isFinished()) {
                return "swampscout description 3";
            } else if (dialogues["swampland scout"].textlines["swampscout meet"].isFinished()) {
                return "swampscout description 2";
            } else {
                return "swampscout description 1";
            }}
    });

    /*
    dialogues["cute little rat"] = new Dialogue({
        name: "cute little rat",
        description: "You see a cute little rat. It appears completely harmless. It has a cute litle crown on its cute little head and is sitting on a cute little comfortable pillow.",
        textlines: {
            "hello": new Textline({ 
                name: "Uhm, hi?",
                text: "Hello, o mighty adventurer!",
                rewards: {
                    textlines: [{dialogue: "cute little rat", lines: ["what"]}],
                },
                locks_lines: ["hello"],
            }),
            "what": new Textline({ 
                name: "What... are you?",
                text: "My name be Ratzor Rathai, the Rat Prince Who Be Promised!",
                rewards: {
                    textlines: [{dialogue: "cute little rat", lines: ["walls"]}],
                },
                locks_lines: ["what"],
            }),
            "who": new Textline({ 
                name: "Promised by who?",
                text: "By my papa, the great Rat God, of course! The He Who Bring Infite Rat Blessings uppon this dimension!",
                rewards: {
                    textlines: [{dialogue: "cute little rat", lines: ["monsters"]}],
                },
                locks_lines: ["who"],
            }),
            "monsters": new Textline({ 
                name: "Are those strange monsters that I fought on the way amonst those 'blessings' you speak of?",
                text: "No no, they don't be blessings, they be the blessed! Creatures of all the creation, who embrace the gift of my papa! Monsters, animals, adventurers, plants, papa accepts all!",
                rewards: {
                    textlines: [{dialogue: "cute little rat", lines: ["walls", "kill", "mind"]}],
                },
                locks_lines: ["monsters"],
            }),
            "mind": new Textline({ 
                name: "And you don't mind that I slaughtered so many rats on my way here?",
                text: "Why? It's the rule of the world that the strong kill the weak and papa believe it too! Besides, maybe you be join us one day? Embrace the truth of your inner rat and reject the human shell!",
                locks_lines: ["mind"],
            }),
            "walls": new Textline({ 
                name: "So some of those wall-like things could have once been human?",
                text: "Only in soul. They be given the blessing of papa, but they try to reject but be too weak to really reject so they end up looking funny.",
                rewards: {
                    textlines: [{dialogue: "cute little rat", lines: ["walls"]}],
                },
                locks_lines: ["monsters"],
            }),
            "kill": new Textline({ 
                name: "Okay, give me one reason why I shouldn't kill you.",
                text: "I don't mind, if I die my soul be return to papa. But my blood be full of papa power, don't do it unless you want to face him personally.",
                rewards: {
                    textlines: [{dialogue: "cute little rat", lines: ["walls"]}],
                },
                locks_lines: ["kill"],
            }),
        },
    });
    */
})();


//Dialogues for interactables
(function(){
    dialogues["altar 1"] = new DialogueComponent({
        name: "altar 1",
        description: "altar 1 description",
        ...dialogue_conditions.blessings_unlocked,
        textlines: {
            "offering": new Textline({
                name: "altar offering",
                text: "altar offering answ",
                branches_into: ["offering 12", "offering 24", "offering 48", "offering 96"],
                branch_behavior: branch_behaviors.DROP,
            }),
            "offering 12": new Textline({
                name: "altar offering 12",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_2,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of learning": 720,
                    }
                }),
            }),
            "offering 24": new Textline({
                name: "altar offering 24",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_5,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of learning": 1440,
                    }
                }),
            }),
            "offering 48": new Textline({
                name: "altar offering 48",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_15,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of learning": 2880,
                    }
                }),
            }),
            "offering 96": new Textline({
                name: "altar offering 96",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_50,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of learning": 5760,
                    }
                }),
            }),
        },
        actions: {
            "pray": new DialogueAction({
                action_id: "pray",
                is_unlocked: true,
                repeatable: true,
                starting_text: "altar 1 pray",
                description: "",
                action_text: "",
                success_text: "altar 1 pray answ",
                attempt_duration: 0,
                success_chances: [1],
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of learning": 30,
                    }
                }),
            }),
        }
    });
    dialogues["altar 2"] = new DialogueComponent({
        name: "altar 2",
        description: "altar 2 description",
        ...dialogue_conditions.blessings_unlocked,
        textlines: {
            "offering": new Textline({
                name: "altar offering",
                text: "altar offering answ",
                branches_into: ["offering 12", "offering 24", "offering 48", "offering 96"],
                branch_behavior: branch_behaviors.DROP,
            }),
            "offering 12": new Textline({
                name: "altar offering 12",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_2,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of speed": 720,
                    }
                }),
            }),
            "offering 24": new Textline({
                name: "altar offering 24",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_5,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of speed": 1440,
                    }
                }),
            }),
            "offering 48": new Textline({
                name: "altar offering 48",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_15,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of speed": 2880,
                    }
                }),
            }),
            "offering 96": new Textline({
                name: "altar offering 96",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_50,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of speed": 5760,
                    }
                }),
            }),
        },
        actions: {
            "pray": new DialogueAction({
                action_id: "pray",
                is_unlocked: true,
                repeatable: true,
                starting_text: "altar 2 pray",
                description: "",
                action_text: "",
                success_text: "altar 2 pray answ",
                attempt_duration: 0,
                success_chances: [1],
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of speed": 30,
                    }
                }),
            }),
        }
    });
    dialogues["altar 3"] = new DialogueComponent({
        name: "altar 3",
        description: "altar 3 description",
        ...dialogue_conditions.blessings_unlocked,
        actions: {
            "pray": new DialogueAction({
                action_id: "pray",
                is_unlocked: true,
                repeatable: true,
                starting_text: "altar 3 pray",
                description: "",
                action_text: "",
                success_text: "altar 3 pray answ",
                floating_click_effects: ['(^=⩊=^)⟆', '₍^. .^₎⟆'],
                attempt_duration: 0,
                success_chances: [1],
                rewards: new Rewards({
                    active_effects: {
                        "Fluffy bliss": 30,
                    }
                }),
            }),
        }
    });
    dialogues["altar 4"] = new DialogueComponent({
        name: "altar 4",
        description: "altar 4 description",
        ...dialogue_conditions.blessings_unlocked,
        textlines: {
            "offering": new Textline({
                name: "altar offering",
                text: "altar offering answ",
                branches_into: ["offering 12", "offering 24", "offering 48", "offering 96"],
                branch_behavior: branch_behaviors.DROP,
            }),
            "offering 12": new Textline({
                name: "altar offering 12",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_2,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of protection": 720,
                    }
                }),
            }),
            "offering 24": new Textline({
                name: "altar offering 24",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_5,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of protection": 1440,
                    }
                }),
            }),
            "offering 48": new Textline({
                name: "altar offering 48",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_15,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of protection": 2880,
                    }
                }),
            }),
            "offering 96": new Textline({
                name: "altar offering 96",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_50,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of protection": 5760,
                    }
                }),
            }),
        },
        actions: {
            "pray": new DialogueAction({
                action_id: "pray",
                is_unlocked: true,
                repeatable: true,
                starting_text: "altar 4 pray",
                description: "",
                action_text: "",
                success_text: "altar 4 pray answ",
                attempt_duration: 0,
                success_chances: [1],
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of protection": 30,
                    }
                }),
            }),
        }
    });
    dialogues["altar 5"] = new DialogueComponent({
        name: "altar 5",
        description: "altar 5 description",
        ...dialogue_conditions.blessings_unlocked,
        textlines: {
            "offering": new Textline({
                name: "altar offering",
                text: "altar offering answ",
                branches_into: ["offering 12", "offering 24", "offering 48", "offering 96"],
                branch_behavior: branch_behaviors.DROP,
            }),
            "offering 12": new Textline({
                name: "altar offering 12",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_2,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of healing": 720,
                    },
                    purge_debuffs: true,
                }),
            }),
            "offering 24": new Textline({
                name: "altar offering 24",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_5,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of healing": 1440,
                    },
                    purge_debuffs: true,
                }),
            }),
            "offering 48": new Textline({
                name: "altar offering 48",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_15,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of healing": 2880,
                    },
                    purge_debuffs: true,
                }),
            }),
            "offering 96": new Textline({
                name: "altar offering 96",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_50,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of healing": 5760,
                    },
                    purge_debuffs: true,
                }),
            }),
        },
        actions: {
            "pray": new DialogueAction({
                action_id: "pray",
                is_unlocked: true,
                repeatable: true,
                starting_text: "altar 5 pray",
                description: "",
                action_text: "",
                success_text: "altar 5 pray answ",
                attempt_duration: 0,
                success_chances: [1],
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of healing": 30,
                    },
                    purge_debuffs: true,
                }),
            }),
        }
    });
    dialogues["altar 6"] = new DialogueComponent({
        name: "altar 6",
        description: "altar 6 description",
        ...dialogue_conditions.blessings_unlocked,
        textlines: {
            "offering": new Textline({
                name: "altar offering",
                text: "altar offering answ",
                branches_into: ["offering 12", "offering 24", "offering 48", "offering 96"],
                branch_behavior: branch_behaviors.DROP,
            }),
            "offering 12": new Textline({
                name: "altar offering 12",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_2,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of strength": 720,
                    }
                }),
            }),
            "offering 24": new Textline({
                name: "altar offering 24",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_5,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of strength": 1440,
                    }
                }),
            }),
            "offering 48": new Textline({
                name: "altar offering 48",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_15,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of strength": 2880,
                    }
                }),
            }),
            "offering 96": new Textline({
                name: "altar offering 96",
                text: "altar offering chosen answ",
                is_branch_only: true,
                ...money_condition_sets.money_50,
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of strength": 5760,
                    }
                }),
            }),
        },
        actions: {
            "pray": new DialogueAction({
                action_id: "pray",
                is_unlocked: true,
                repeatable: true,
                starting_text: "altar 6 pray",
                description: "",
                action_text: "",
                success_text: "altar 6 pray answ",
                attempt_duration: 0,
                success_chances: [1],
                rewards: new Rewards({
                    active_effects: {
                        "Blessing of strength": 30,
                    },
                }),
            }),
        }
    });
})();

//setup ids in case they might be needed for something
Object.keys(dialogues).forEach(dialogue_key => {
    const dial = dialogues[dialogue_key];
    dial.id = dialogue_key;

    Object.keys(dial.textlines).forEach(textline_key => {
        const textline = dial.textlines[textline_key];
        if(textline.locks_lines) {
            if(!textline.rewards.locks.textlines[dialogue_key]) {
                textline.rewards.locks.textlines[dialogue_key] = [];
            }
            textline.rewards.locks.textlines[dialogue_key].push(...textline.locks_lines);
        }
    });

    Object.keys(dial.actions || {}).forEach(action_key => {
        dial.actions[action_key].action_id = action_key;

        availabilities["action"][dialogue_key+"-"+action_key] = dial.actions[action_key].getAvailabilityComponent();
    });
});

export {dialogues};