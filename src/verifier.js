import { effect_templates } from "./active_effects.js";
import { activities } from "./activities.js";
import { character } from "./data/character.js";
import { dialogues } from "./data/dialogues.js";
import { enemy_templates } from "./enemies.js";
import { item_templates } from "./items.js";
import { locations } from "./data/locations.js";
import { skills, skill_categories } from "./data/skills.js";
import { quests } from "./quests.js";
import { market_region_mapping } from "./market_saturation.js";
import { translations } from "./translation.js";
import { recipes } from "./crafting_recipes.js";
import { get_context, language } from "./main.js";
import { translations_for_verifier } from "../locales/english.js";
import NPCRegistry from "./data/npcs.js";
import { traders } from "./data/traders.js";
import inventory_templates from "./data/inventory_templates.js";
import interactableRegistry from "./data/interactables.js";

const trc = 1000000; //time rounding precision

function Verify_Game_Objects() {
    let results = [0,0];
    let overall_start_time = performance.now();
    let start_time = performance.now();
    let item_results = [0,0];
    console.log("Began verifying game objects.");
    console.log("Began verifying items.");
    for(const [key,item] of Object.entries(item_templates)){
        let has_issue = false;
        if(key !== item.id) {
            console.error(`Id mismatch: "${key}" - "${item.id}"`);
            has_issue = true;
        }
        if(item.tags.usable) {
            for(let i = 0; i < item.effects.length; i++) {
                if(!effect_templates[item.effects[i].effect]) {
                    console.error(`Effect "${item.effects[i].effect}" of item "${key}" is not defined in effect templates`);
                    has_issue = true;
                }
            }
        }

        if(item.stats) {
            Object.keys(item.stats).forEach(stat_key => {
                if(character.getBaseStats()[stat_key] === undefined) {
                    console.error(`Item "${key}" has a non-existent stat "${stat_key}"`);
                    has_issue = true;
                } else {
                    Object.keys(item.stats[stat_key]).forEach(stat_type_key => {
                        if(stat_type_key !== "multiplier" && stat_type_key !== "flat") {
                            console.error(`Item "${key}" has a non-existent stat type "${stat_type_key}" (should be 'multiplier' or 'flat')`);
                            has_issue = true;
                        }
                    });
                }
            })
        }
        /*
        if(item.effects) {
            for(let i = 0; i < item.effects.length; i++) {
                if(!effect_templates[item.effects[i].effect]) {
                    console.error(`Item "${key}" refers to a non-existent effect "${item.effects[i].effect}"`);
                    has_issue = true;
                }
            }
        }
        */
        if(item.value <= 0 && !item.tags.unsellable) {
            console.error(`Item "${key}" has a value of ${item.value}. This is not supported - items not marked as unsellable need to have value that is a positive integer.`);
            has_issue = true;
        }

        item_results[0]++;
        item_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    let end_time = performance.now();
    if(item_results[1] > 0) {
        console.log(`Finished verifying items in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${item_results[1]} out of ${item_results[0]}`);
    } else {
        console.log(`Finished verifying ${item_results[0]} items in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let skill_results = [0,0];
    console.log("Began verifying skills.");
    for(const [key,skill] of Object.entries(skills)){
        let has_issue = false;
        if(key !== skill.skill_id) {
            console.error(`Id mismatch: "${key}" - "${skill.skill_id}"`);
            has_issue = true;
        }

        if(skill.milestones) {
            Object.values(skill.milestones).forEach(milestone => {
                Object.keys(milestone).forEach(milestone_reward_type_key => {
                    if(milestone_reward_type_key !== "unlocks" && milestone_reward_type_key !== "stats" && milestone_reward_type_key !== "xp_multipliers") {
                        console.error(`Skill "${key}" has a milestone reward to a non-existent category of "${milestone_reward_type_key}"`);
                        has_issue = true;
                    } else {
                        if(milestone_reward_type_key === "unlocks"){
                            Object.keys(milestone[milestone_reward_type_key]).forEach(unlock_key => {
                                if(unlock_key !== "skills" && unlock_key !== "recipes" && unlock_key !== "quests") {
                                    console.error(`Skill "${key}" has a milestone reward in form of unlocking "${unlock_key}" which is not supported`);
                                    has_issue = true;
                                }
                            });
                        } else if(milestone_reward_type_key === "stats"){
                            Object.keys(milestone[milestone_reward_type_key]).forEach(stat_key => {
                                if(character.getBaseStats()[stat_key] === undefined) {
                                    console.error(`Skill "${key}" has a milestone reward for a non-existent stat "${stat_key}"`);
                                    has_issue = true;
                                }
                                Object.keys(milestone[milestone_reward_type_key][stat_key]).forEach(stat_type=>{
                                    if(stat_type !== "flat" && stat_type !== "multiplier") {
                                        console.error(`Skill "${key}" has a milestone reward to stats of wrong type "${stat_type}". Should be "flat" or "multiplier"`);
                                        has_issue = true;
                                    }
                                });
                            });
                        } else { //xp_multipliers
                            Object.keys(milestone[milestone_reward_type_key]).forEach(skill_key => {
                                if(skill_key !== "all" && skill_key !== "all_skill" && skill_key !== "hero" && !skills[skill_key]) {
                                    if(skill_key.includes("category_")) {
                                        if(!skill_categories[skill_key.replace("category_","")]) {
                                            has_issue = true;
                                            console.error(`Skill "${key}" has a milestone reward for a non-existent skill "${skill_key}"`);
                                        }
                                    } else {
                                        has_issue = true;
                                        console.error(`Skill "${key}" has a milestone reward for a non-existent skill "${skill_key}"`);
                                    }
                                }
                            });
                        }
                    }
                });
                /*
                if(character.base_stats[stat_key] === undefined) {
                    console.error(`Item "${key}" has a non-existent stat "${stat_key}"`);
                    has_issue = true;
                } else {
                    Object.keys(skill.stats[stat_key]).forEach(stat_type_key => {
                        if(stat_type_key !== "multiplier" && stat_type_key !== "flat") {
                            console.error(`Item "${key}" has a non-existent stat type "${stat_type_key}" (should be 'multiplier' or 'flat')`);
                            has_issue = true;
                        }
                    });
                }*/
            });
        }

        skill_results[0]++;
        skill_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    end_time = performance.now();
    if(skill_results[1] > 0) {
        console.log(`Finished verifying skills in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${skill_results[1]} out of ${skill_results[0]}`);
    } else {
        console.log(`Finished verifying ${skill_results[0]} skills in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }


    start_time = performance.now();
    let location_results = [0,0];
    console.log("Began verifying locations.");
    for(const [key,location] of Object.entries(locations)){
        let has_issue = false;
        if(key !== location.id) {
            console.error(`Id mismatch: "${key}" - "${location.id}"`);
            has_issue = true;
        }
        if(location.tags["safe_zone"]) {
            for(let i = 0; i < location.npcs.length; i++) {
                try {
                    const npc = NPCRegistry.get(location.npcs[i]); //this can throw an error if npc doesn't exist, therefore try-catch

                    if(npc.tags.trader) {
                        if(!location.market_region) {
                            console.error(`Location "${key}" has at least one trader but no trade region assigned!`);
                            has_issue = true;
                        } else {
                            if(!market_region_mapping[location.market_region]) {
                                console.error(`Location "${key}" has market region "${location.market_region}" assigned, but no such region is present in region mapping!`);
                                has_issue = true;
                            }
                        }
                    }
                } catch(e) {
                    console.error(`Location "${key}" refers to a non-existent npc "${location.npcs[i]}"`);
                    has_issue = true;
                }
            }

            for(let i = 0; i < location.connected_locations.length; i++) {
                if(!location.connected_locations[i].location) {
                    console.error(`Location "${key}" is connected to a non-existent location.`);
                    has_issue = true;
                }
            }
            Object.keys(location.activities).forEach(activity_key => {
                if(!activities[location.activities[activity_key].activity_name]) {
                    console.error(`Location "${key}" refers to a non-existent activity "${location.activities[activity_key].activity_name}"`);
                    has_issue = true;
                }
                for(let i = 0; i < location.activities[activity_key].gained_resources?.length; i++) {
                    if(!item_templates[location.activities[activity_key].gained_resources.resources[i].name]) {
                        console.error(`Activity "${activity_key}" in location "${key}" refers to a non-existent item "${location.activities[activity_key].gained_resources.resources[i].name}"`);
                        has_issue = true;
                    }
                }   
            });
        } else if(location.tags["combat_zone"]) {

            if(location.parent_location == undefined) {
                console.error(`Combat location "${key}" refers to a non-existent parent"`);
                has_issue = true;
            }

            for(let i = 0; i < location.enemies_list?.length; i++) {
                if(!enemy_templates[location.enemies_list[i]]) {
                    console.error(`Location "${key}" refers to a non-existent enemy "${location.enemies_list[i]}"`);
                    has_issue = true;
                }
            }

            for(let i = 0; i < location.enemy_groups_list?.length; i++) {
                for(let j = 0; j < location.enemy_groups_list[i].enemies.length; j++) {
                    if(!enemy_templates[location.enemy_groups_list[i].enemies[j]]) {
                        console.error(`Location "${key}" refers to a non-existent enemy "${location.enemy_groups_list[i].enemies[j]}"`);
                        has_issue = true;
                    }
                }
            }

            if(location.first_reward) {
                if(!verify_rewards(location.first_reward, "location", key)){
                    //has_issue = true;
                }
            }
            if(location.repeatable_reward) {
                if(!verify_rewards(location.repeatable_reward, "location", key)){
                    has_issue = true;
                }
            }
            if(location.rewards_with_clear_requirement) {
                for(let i = 0; i < location.rewards_with_clear_requirement.length; i++) {
                    if(!verify_rewards(location.rewards_with_clear_requirement[i], "location", key)){
                        has_issue = true;
                    }
                }
            }
        }

        location_results[0]++;
        location_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    end_time = performance.now();
    if(location_results[1] > 0) {
        console.log(`Finished verifying locations in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${location_results[1]} out of ${location_results[0]}`);
    } else {
        console.log(`Finished verifying ${location_results[0]} locations in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let enemy_results = [0,0];
    console.log("Began verifying enemies.");
    for(const [key,enemy] of Object.entries(enemy_templates)){
        let has_issue = false;
        if(key !== enemy.id) {
            console.error(`Id mismatch: "${key}" - "${enemy.id}"`);
            has_issue = true;
        }

        for(let i = 0; i < enemy.loot_list.length; i++) {
            if(!item_templates[enemy.loot_list[i].item_name]) {
                console.error(`Enemy "${key}" refers to a non-existent item "${enemy.loot_list[i].item_name}"`);
                has_issue = true;
            }
        }

        enemy_results[0]++;
        enemy_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    end_time = performance.now();
    if(enemy_results[1] > 0) {
        console.log(`Finished verifying enemies in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${enemy_results[1]} out of ${enemy_results[0]}`);
    } else {
        console.log(`Finished verifying ${enemy_results[0]} in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let trader_results = [0,0];
    console.log("Began verifying traders and inventory templates.");
    for(const [key, ] of Object.entries(traders)) {
        let has_issue = false;
        const template = inventory_templates[traders[key].inventory_template];

        if(!template) {
            has_issue = true;
            console.error(`Trader "${key}" uses non-existent inventory template "${traders[key].inventory_template}"`);
        } else {
            for(let i = 0; i < template.length; i++) {
                for(let j = 0; j < template[i].items.length; j++) {
                    if(!item_templates[template[i].items[j].item_name]) {
                        has_issue = true;
                        console.error(`Inventory template "${traders[key].inventory_template}" uses non-existent item "${template[i].items[j].item_name}"`);
                    }
                }
            }
        }

        trader_results[0]++;
        trader_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    end_time = performance.now();
    if(trader_results[1] > 0) {
        console.log(`Finished verifying traders in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${trader_results[1]} out of ${trader_results[0]}`);
    } else {
        console.log(`Finished verifying ${trader_results[0]} traders in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let market_region_results = [0,0];
    console.log("Began verifying market regions.");
    for(const [key, ] of Object.entries(market_region_mapping)) {
        let has_issue = false;

        let is_present = false;
        Object.values(locations).forEach(location => {
            if(location.market_region === key) {
                is_present = true;
            }
        });

        if(!is_present) {
            has_issue = true;
            console.error(`Market region "${key}" is not used for any location despite being defined in region connections!`);
        }
        market_region_results[0]++;
        market_region_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    end_time = performance.now();
    if(market_region_results[1] > 0) {
        console.log(`Finished verifying market regions in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${market_region_results[1]} out of ${market_region_results[0]}`);
    } else {
        console.log(`Finished verifying ${market_region_results[0]} market regions in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let dialogue_results = [0,0];
    console.log("Began verifying dialogues.");
    for(const [key, value] of Object.entries(dialogues)) {
        let has_issue = false;

        for(const [textline_key, textline] of Object.entries(value.textlines)) {
            if(!translations[language][textline.name]) {
                has_issue = true;
                console.error(`Textline "${textline_key}" in "${key}" has no translation provided for starting text for your chosen language "${language}"`);
            }
            if(!translations[language][textline.getText(get_context())]) {
                //might miss something if there are multiple options provided
                has_issue = true;
                console.error(`Textline "${textline_key}" in "${key}" has no translation provided for answer text for your chosen language "${language}"`);
            }
            if(textline.rewards) {
                if(!verify_rewards(textline.rewards, "textline", key, textline_key)) {
                    has_issue = true;
                }
            }
        }

        for(const [action_key, action] of Object.entries(value.actions)) {
            if(!translations[language][action.starting_text]) {
                has_issue = true;
                console.error(`Action "${action_key}" in "${key}" has no translation provided for starting text for your chosen language "${language}"`);
            }
            if(!translations[language][action.success_text]) {
                has_issue = true;
                console.error(`Textline "${action_key}" in "${key}" has no translation provided for success text for your chosen language "${language}"`);
            }
            for(let i = 0; i < action.success_texts.length; i++) {
                if(!translations[language][action.success_texts[i]]) {
                    has_issue = true;
                    console.error(`Textline "${action_key}" in "${key}" has no translation provided for success text #${i} (translation key: '${action.success_texts[i]}' for your chosen language "${language}"`);
                }
            }
        }

        dialogue_results[0]++;
        dialogue_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }

    end_time = performance.now();
    if(dialogue_results[1] > 0) {
        console.log(`Finished verifying dialogues in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${dialogue_results[1]} out of ${dialogue_results[0]}`);
    } else {
        console.log(`Finished verifying ${dialogue_results[0]} dialogues in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let recipes_results = [0,0];
    console.log("Began verifying recipes.");
    Object.keys(recipes).forEach(recipe_category => {
        Object.keys(recipes[recipe_category]).forEach(recipe_subcategory => {
            for(const [key, value] of Object.entries(recipes[recipe_category][recipe_subcategory])) {
            let has_issue = false;
            if(!skills[value.recipe_skill]) {
                has_issue = true;
                console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" refers to nonexistent skill "${value.recipe_skill}"`);
            }

            if(recipe_subcategory === "items"){
                if(!item_templates[value.result.result_id]) {
                    has_issue = true;
                    console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" creates nonexistent item "${value.result.result_id}"`);
                }

                for(let i = 0; i < value.materials.length; i++) {
                    if(value.materials[i].material_id && !item_templates[value.materials[i].material_id]) {
                        has_issue = true;
                        console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" uses nonexistent material "${value.materials[i].material_id}"`);
                    }
                }
                
            } else if(value.recipe_type === "componentless" || value.recipe_type === "component") {
                for(let i = 0; i < value.materials.length; i++) {
                    if(value.materials[i].material_id && !item_templates[value.materials[i].material_id]) {
                        has_issue = true;
                        console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" uses nonexistent material "${value.materials[i].material_id}"`);
                    }
                    if(!item_templates[value.materials[i].result_id]) {
                        has_issue = true;
                        console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" creates nonexistent item "${value.materials[i].result_id}"`);
                    }
                }
            }

            recipes_results[0]++;
            recipes_results[1]+=has_issue;
            results[0]++;
            results[1]+=has_issue;
        }
        });
    });

    end_time = performance.now();
    if(recipes_results[1] > 0) {
        console.log(`Finished verifying recipes in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${recipes_results[1]} out of ${recipes_results[0]}`);
    } else {
        console.log(`Finished verifying ${recipes_results[0]} recipes in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let interactable_results = [0,0];
    console.log("Began verifying interactables and npcs.");
    const interactables = interactableRegistry.getAll();
    const npcs = NPCRegistry.getAll();
    Object.keys(interactables).forEach(interactable_id => {
        let has_issue = false;
        if(npcs[interactable_id]) {
            has_issue = true;
            console.error(`ID "${interactable_id}" is used both in Interactables and in NPCs. This will lead to serious issues with data handling.`);
        }

        recipes_results[0]++;
        recipes_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });

    end_time = performance.now();
    if(interactable_results[1] > 0) {
        console.log(`Finished verifying interactables in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${interactable_results[1]} out of ${interactable_results[0]}`);
    } else {
        console.log(`Finished verifying ${interactable_results[0]} interactables in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }


    start_time = performance.now();
    let translation_results = [0,0];
    Object.values(translations_for_verifier).forEach(translation_category => {
        const unique_keys = {};
        Object.keys(translation_category).forEach(key => {

            translation_results[0]++;
            results[0]++;

            if(unique_keys[key]) {

                console.error(`Translation key "${key}" is used multiple times!`);
                translation_results[1]++;
                results[1]++;
            } else {
                unique_keys[key] = true;
            }
        });
    });

    let overall_end_time = performance.now();
    let result_message;
    if(results[1] > 0) {
        result_message = `Finished verifying game objects in: ${Math.round(trc*(overall_end_time-overall_start_time))/trc}s\nFound issue in ${results[1]} out of ${results[0]}`;
    } else {
        result_message = `Finished verifying ${results[0]} game objects in: ${Math.round(trc*(overall_end_time-overall_start_time))/trc}s\nNo issues were found.`;
    }

    console.log(result_message);
    return results[1] == 0;
}

function verify_rewards(rewards, source_type, source_key, subsource_key) {
    //todo
    //doesn't yet cover: actions, activities, global activities, locking, quest unlocks, traders, money, reputation, items, flags
    let is_correct = true;
    let rewards_to_process;

    if(!Array.isArray(rewards)) {
        rewards_to_process = [rewards];
    } else {
        rewards_to_process = rewards;
    }

    for(let i = 0; i < rewards_to_process.length; i++) {
        Object.keys(rewards_to_process[i]).forEach(reward_type => {
            if(!rewards_to_process[i][reward_type]) {
                return; //nullish value is not an issue
            }

            if(reward_type === "xp" && typeof rewards_to_process[i][reward_type] !== 'number') {
                console.error(create_reward_error_message(source_type, source_key, subsource_key) + "wrong kind of reward of 'xp' type, should be Number but found '"+typeof rewards_to_process[i][reward_type]+"'");
                is_correct = false;
            } else if(reward_type === "skill_xp") {
                Object.keys(rewards_to_process[i][reward_type]).forEach(skill_id =>{
                    if(!skills[skill_id]) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + "wrong skill id for 'skill_xp', no such skill as '"+skill_id+"'");
                        is_correct = false;
                    }
                    if(typeof rewards_to_process[i][reward_type][skill_id] !== 'number') {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + "wrong kind of reward of 'skill xp' type for '" +skill_id+"', should be Number but found '"+typeof rewards_to_process[i][reward_type][skill_id]+"'");
                        is_correct = false;
                    }
                });
            } else if(reward_type === "locations") {
                for(let j = 0; j < rewards_to_process[i][reward_type].length; j++) {
                    if(!locations[rewards_to_process[i][reward_type][j].location]) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent location '${rewards_to_process[i][reward_type][j].location}' listed for unlocks`);
                        is_correct = false;
                    }
                }
            } else if(reward_type === "textlines") {
                for(let j = 0; j < rewards_to_process[i][reward_type].length; j++) {
                    if(!dialogues[rewards_to_process[i][reward_type][j].dialogue]) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent dialogue '${rewards_to_process[i][reward_type][j].dialogue}' listed for textline unlocks`);
                        is_correct = false;
                    }
                    for(let k = 0; k < rewards_to_process[i][reward_type][j].lines.length; k++) {
                        if(!dialogues[rewards_to_process[i][reward_type][j].dialogue].textlines[rewards_to_process[i][reward_type][j].lines[k]]) {
                            console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent textline '${rewards_to_process[i][reward_type][j].lines[k]}' listed for unlocks in dialogue '${rewards_to_process[i][reward_type][j].dialogue}'`);
                            is_correct = false;
                        }
                    }
                }
            } else if(reward_type === "move_to") {
                if(!locations[rewards_to_process[i][reward_type].location]) {
                    console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent location '${rewards_to_process[i][reward_type].location}' listed for moving to`);
                    is_correct = false;
                }
            } else if(reward_type === "quest_progress") {
                for(let j = 0; j < rewards_to_process[i][reward_type].length; j++) {
                    if(!quests[rewards_to_process[i][reward_type][j].quest_id]) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent quest '${rewards_to_process[i][reward_type][j].quest_id}' listed for progressing`);
                        is_correct = false;
                    }
                    if(quests[rewards_to_process[i][reward_type][j].quest_id].quest_tasks.length < rewards_to_process[i][reward_type][j].task_index) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `too high task index for progressing quest '${rewards_to_process[i][reward_type][j].quest_id}'`);
                        is_correct = false;
                    }
                }
            }
        });
    }

    return is_correct;
}

function create_reward_error_message(source_type, source_key, subsource_key) {
    if(source_type === "location") {
        return `Location "${source_key}" has a `;
    } else if(source_type === "textline") {
        return `Textline "${subsource_key}" in dialogue "${source_key}" has a `;
    }
}

export {
    Verify_Game_Objects
}