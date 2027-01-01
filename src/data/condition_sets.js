"use strict";


const condition_sets = {
    gang_cleared: {
        location_clears: {
            "Gang hideout": {
                at_least: 1,
            }
        }
    },
    gang_not_cleared: {
        location_clears: {
            "Gang hideout": {
                at_most: 0,
            }
        }
    },
    swamp_quest_not_done: {
        quests_not_finished: ["In Times of Need"],
    },
    swamp_quest_done: {
        quests_finished: ["In Times of Need"],
    },
    registered_adventurer: {
        flags: ["is_registered_adventurer"],
    },
    rank_1_adventurer: {
        guild_ranks: {
            "Adventurer": 1,
        }
    },
    plate_unlocked: {
        flags: ["is_plate_armor_unlocked"],
    }
}


export { condition_sets };