"use strict";

import { current_game_time, is_night } from "./game_time.js";
import { item_templates, item_log, getItem, book_stats, rarity_multipliers, getArmorSlot, getItemFromKey, getItemRarity} from "./items.js";
import { loot_sold_count, market_region_mapping, recover_item_prices, trickle_market_saturations, set_loot_sold_count, capped_at } from "./market_saturation.js";
import { locations, favourite_locations, location_types } from "./data/locations.js";
import { skills } from "./data/skills.js";
import { which_skills_affect_skill } from "./models/skill.js";
import { enemy_killcount, enemy_templates, tags_for_droprate_modifier_skills } from "./enemies.js";
import { is_in_trade, start_trade, cancel_trade, accept_trade, exit_trade,
         add_to_buying_list, remove_from_buying_list, add_to_selling_list, remove_from_selling_list} from "./trade.js";
import { character, 
         time_until_wet,
         cold_status_temperatures,
         time_until_cold,
         time_until_cold_when_wet,
         cold_status_effects,
         hero_id,
         } from "./data/character.js";
import { activities } from "./activities.js";
import { end_activity_animation, 
         update_displayed_character_inventory, update_displayed_trader_inventory, sort_displayed_inventory, sort_displayed_skills,
         update_displayed_money, log_message,
         update_displayed_combat_location, update_displayed_normal_location,
         log_loot, update_displayed_equipment,
         update_displayed_health, update_displayed_stamina,
         format_money, update_displayed_stats,
         update_displayed_effects, update_displayed_effect_durations,
         update_displayed_time, update_displayed_character_xp, 
         start_sleeping_display,
         create_new_skill_bar, update_displayed_skill_bar, update_displayed_skill_description,
         update_displayed_ongoing_activity, 
         remove_fast_travel_choice,
         create_new_bestiary_entry,
         start_reading_display,
         update_displayed_xp_bonuses, 
         update_displayed_skill_xp_gain, update_all_displayed_skills_xp_gain, update_displayed_stance_list, 
         update_displayed_stamina_efficiency, update_displayed_stance, update_displayed_faved_stances,
         update_gathering_tooltip,
         open_crafting_window,
         update_displayed_location_types,
         close_crafting_window,
         switch_crafting_recipes_page,
         switch_crafting_recipes_subpage,
         create_displayed_crafting_recipes,
         update_displayed_component_choice,
         update_displayed_material_choice,
         update_recipe_tooltip,
         update_displayed_crafting_recipes,
         update_item_recipe_visibility,
         update_item_recipe_tooltips,
         update_displayed_book,
         update_backup_load_button,
         update_other_save_load_button,
         set_game_action_finish_text,
         update_game_action_progress_bar,
         update_game_action_finish_button,
         update_displayed_storage_inventory,
         update_location_icon,
         skill_list,
         update_booklist_entry,
         update_displayed_temperature,
         update_displayed_quest,
         start_rain_animation,
         start_snow_animation,
         stop_background_animation,
         skill_category_order,
         update_displayed_total_price,
         start_stars_animation,
         update_export_button_tooltip,
         update_displayed_reputation,
         hide_loading_screen,
         set_loading_screen_versions,
         set_loading_screen_errors_warning,
         set_loading_screen_progress,
         hide_loading_text,
         show_play_button,
         set_loading_screen_warnings_warning,
         fill_action_box,
         update_bestiary_entry_killcount,
         update_bestiary_entry_tooltip,
         set_play_button_text,
         create_floating_effect,
         booklist_entry_divs,
         update_location_kill_count,
         change_completed_quest_visibility,
         update_fav_display,
         update_displayed_item_log,
         set_light_based_background_color,
         unassign_dynamic_messages,
         fill_character_bio,
         insert_HTML,
         log_location_xp,
         update_displayed_achievements,
         notification_sources,
         remove_displayed_notification,
         add_achievement_to_display,
         sort_displayed_achievements,
         dialogue_div_to_talkable,
         start_game_action_display,
        } from "./display.js";
import { update_displayed_fighters_stats, update_displayed_health_of_fighter, } from "./ui/combat_display.js";
import { compare_game_version, crafting_tags_to_skills, get_component_name, is_a_older_than_b, get_item_mapping, random_range, skill_consumable_tags, rtp, write_availability_status, npc_key_mapping } from "./misc.js";
import { stances } from "./combat_stances.js";
import { recipes, get_recipe_xp_value, get_component_stats } from "./crafting_recipes.js";
import { game_version, get_game_version } from "./game_version.js";
import { ActiveEffect, effect_templates } from "./active_effects.js";
import { open_storage, close_storage, move_item_to_storage, remove_item_from_storage, player_storage, is_storage_open } from "./data/storage.js";
import { Verify_Game_Objects } from "./verifier.js";
import { quests, questManager, active_quests } from "./quests.js";
import { get_current_temperature_smoothed, is_raining } from "./weather.js";
import { Pathfinder, speed_modifiers_from_skills } from "./pathfinding.js";
import { translationManager } from "./translation.js";
import { characterCreator } from "./character_creation.js";
import { config } from "./config.js";
import NPCRegistry from "./data/npcs.js";
import { inventories } from "./components/inventory_component.js";
import { levels, availabilities } from "./data/component_references.js";
import { dialogues } from "./data/dialogues.js";
import { flag_to_status, status_to_flag } from "./components/availability_component.js";
import { height_values } from "./models/person.js";
import { playable_races } from "./races.js";
import { fill_availability_methods } from "./component_management.js";
import Combat from "./models/combat.js";
import { Rewards } from "./rewards.js";
import { ReputationManager } from "./reputation.js";
import { DataViewer } from "./mods/debug_screen.js";
import { traders } from "./data/traders.js";
import { dialogue_owners } from "./components/dialogue_component.js";
import { delayed_rewards } from "./delayed_rewards.js";
import { achievements } from "./data/achievements.js";
import interactableRegistry from "./data/interactables.js";
import { branch_behaviors, content_stack_removal_options } from "./enums.js";

fill_availability_methods();

const save_key = "save data";
const dev_save_key = "dev save data";
const backup_key = "backup save";
const dev_backup_key = "dev backup save";

const global_flags = {
    is_gathering_unlocked: false,
    is_crafting_unlocked: false,
    is_strength_proved: false, //this role could be fulfilled by a quest, but it was originally added before that mechanic; besides, flags are cool and elegant
    is_mofu_mofu_enabled: true,
    is_guard_met: false, //village guard, for a few textlines
    is_hero_created: false, //changed after going through hero creation panel
    is_registered_adventurer: false, //joining the guild, unlocks some stuff
    are_temple_blessings_unlocked: false, //in case new blessings are added, easier to keep them available without redoing some dialogue
    does_know_about_ritual: false,
    is_memory_restored: false,
    is_plate_armor_unlocked: false,
};
const flag_unlock_texts = {
    is_gathering_unlocked: "You have gained the ability to gather new materials! Remember to equip your tools first <br>[Note: equipped tools do not appear in inventory as you will be swapping them very rarely]",
    is_crafting_unlocked: "You have gained the ability to craft items and equipment!",
}

const play_button = document.getElementById("loading_screen_play_button");

const languages = {
    english: "english",
};

let language = languages.english;

let is_loading_error = false;


//some random stats to keep count of in case they ever become relevant
const game_stats = {
    total_playtime: 0, //in seconds
    total_deaths: 0,
    total_crafting_attempts: 0,
    total_crafting_successes: 0,
    total_kills: 0,
    total_crits_done: 0,
    total_crits_taken: 0,
    total_hits_done: 0,
    total_hits_taken: 0,
    strongest_hit: 0,
    gathered_materials: {},
}


//keeping the time to use it for export bonus
let last_rewarded_export = 0;

//temperature
let current_temperature = 20;

let rain_counter = 0;
const cold_status_counters = [0,0,0,0];

let was_raining = false;
let was_starry = false;

//current Combat object
let current_combat = null;

//current location
let current_location;

let current_activity;

let game_action_interval;
let game_action_tick;
let current_game_action;

//loot from currently active source (combat location or specific activity), used for display if dynamic loot logging option is enabled
const current_loot = {
    recent: {},
    total: {},
}

//xp from current combat zone
const current_xp = {
    recent: 0,
    total: 0,
    count: 0,
}

//time needed to travel from A to B
let travel_times = {};
let pathfinder;

//locations for fast travel
let unlocked_beds = {};

//resting, true -> health regenerates
let is_resting = true;

//sleeping, true -> health regenerates, timer goes up faster
let is_sleeping = false;

let last_location_with_bed = null; //actually last location where player slept!
let last_combat_location = null;

//reading, either null or book name
let is_reading = null;

//ticks between saves, 60 = ~1 minute
const save_period = 60;
let save_counter = 0;

//ticks between backup saves, 60 = ~1 minute
const backup_period = 3600;
let backup_counter = 0;

//can be changed without reloading if dev mode is active, hence not a const
let tickrate = config.tickrate;

//accumulates deviations
let time_variance_accumulator = 0;
//all 3 used for calculating and adjusting tick durations
let time_adjustment = 0;
let start_date;
let end_date;

/**
 * {id, type}
 */
let current_dialogue_source = {};
const active_effects = {};
//e.g. health regen from food

const pending_rewards = {};

let selected_stance = stances["normal"];
let current_stance = stances["normal"];
const faved_stances = {};

const favourite_consumables = {};
//consumables that are to be used automatically if their effect runs out

const favourite_items = {};
//items to be displayed with "show faves" option in inventory

//stuff from options panel
const game_options = {
    uniform_text_size_in_action: false,
    auto_return_to_bed: true,
    remember_message_log_filters: false,
    remember_sorting_options: false, //not in use?
    combat_disable_autoswitch: false,

    do_dynamic_loot_message: false, //aplies to location xp message as well

    auto_use_when_longest_runs_out: true, //can't actually be changed by a player; despite the name, it decides whether to first use longest-duration item or shortest-duration item
    use_uncivilised_temperature_scale: false, //true -> swap Celsius for Fahrenheit
    do_background_animations: false,
    change_background_color: false,
    skip_play_button: false, //not really skips, just automatically clicks it right after loading
    mofu_mofu_mode: true,
    do_enemy_onhit_animations: true,
    expo_threshold: 9,
    hide_max_level_skills: false,
    use_text_outlines_for_tooltips: true,
    use_text_outlines_for_bars: true,

    stop_crafting_on_material_change: true, //not changeable
};

let message_log_filters = {
    unlocks: true,
    events: true,
    combat: true,
    loot: true,
    crafting: true,
    background: true,
};

//holds the stack of dialogues/textlines and actions/activities
const content_stack = [];

//character name
const name_field = document.getElementById("character_name_field");
name_field.value = character.name;
name_field.addEventListener("change", () => character.name = name_field.value.toString().trim().length>0?name_field.value:"Hero");

const time_field = document.getElementById("time_div");
time_field.innerText = current_game_time.toString();

const full_stats = character.getFullStats();

function option_uniform_textsize(option) {
    //doesn't really force same textsize, just changes some variables so they match
    const checkbox = document.getElementById("options_textsize");
    if(checkbox.checked || option) {
        game_options.uniform_text_size_in_action = true;    
        document.documentElement.style.setProperty('--options_action_textsize', '20px');
    } else {
        game_options.uniform_text_size_in_action = false;
        document.documentElement.style.setProperty('--options_action_textsize', '16px');
    }

    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_bed_return(option) {
    const checkbox = document.getElementById("options_bed_return");

    if(option !== undefined) {
        game_options.auto_return_to_bed = option;
        checkbox.checked = option;
    } else {
        game_options.auto_return_to_bed = checkbox.checked;
    }
}

function option_remember_filters(option) {
    const checkbox = document.getElementById("options_save_messagelog_settings");
    if(checkbox.checked || option) {
        game_options.remember_message_log_filters = true;
    } else {
        game_options.remember_message_log_filters = false;
    }

    if(option !== undefined) {
        checkbox.checked = option;

        if(message_log_filters.unlocks){
            document.documentElement.style.setProperty('--message_unlocks_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_unlocks_display', 'none');
            document.getElementById("message_show_unlocks").classList.remove("active_selection_button");
        }

        if(message_log_filters.combat) {
            document.documentElement.style.setProperty('--message_combat_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_combat_display', 'none');
            document.getElementById("message_show_combat").classList.remove("active_selection_button");
        }

        if(message_log_filters.events) {
            document.documentElement.style.setProperty('--message_events_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_events_display', 'none');
            document.getElementById("message_show_events").classList.remove("active_selection_button");
        }

        if(message_log_filters.loot) {
            document.documentElement.style.setProperty('--message_loot_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_loot_display', 'none');
            document.getElementById("message_show_loot").classList.remove("active_selection_button");
        }

        if(message_log_filters.crafting) {
            document.documentElement.style.setProperty('--message_crafting_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_crafting_display', 'none');
            document.getElementById("message_show_crafting").classList.remove("active_selection_button");
        }

        if(message_log_filters.background) {
            document.documentElement.style.setProperty('--message_background_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_background_display', 'none');
            document.getElementById("message_show_background").classList.remove("active_selection_button");
        }
    }
}

function option_combat_autoswitch(option) {
    const checkbox = document.getElementById("options_dont_autoswitch_to_combat");

    if(checkbox.checked || option) {
        game_options.disable_combat_autoswitch = true;
    } else {
        game_options.disable_combat_autoswitch = false;
    }

    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_expo_threshold(option) {
    const input = document.getElementById("options_expo_threshold");

    game_options.expo_threshold = option || input.value || 0;

    if(option !== undefined) {
        input.value = option;
    }
    input.nextElementSibling.value = '1e'+game_options.expo_threshold;
}

function option_use_uncivilised_temperature_scale(option) {
    const checkbox = document.getElementById("options_use_uncivilised_temperature_scale");
    if(checkbox.checked || option) {
        game_options.use_uncivilised_temperature_scale = true;
    } else {
        game_options.use_uncivilised_temperature_scale = false;
    }

    if(option !== undefined) {
        checkbox.checked = option;
    }

    update_displayed_temperature();
}

function option_do_background_animations(option) {
    const checkbox = document.getElementById("options_do_background_animations");
    if(checkbox.checked || option) {
        game_options.do_background_animations = true;
    } else {
        game_options.do_background_animations = false;
        stop_background_animation();
        
        window.removeEventListener("resize", start_snow_animation);
        window.removeEventListener("resize", start_rain_animation);
        window.removeEventListener("resize", start_stars_animation);
    }

    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_change_background_color(option) {
    const checkbox = document.getElementById("options_change_background_color");
    if(checkbox.checked || option) {
        game_options.change_background_color = true;
        set_light_based_background_color(!current_location.is_under_roof);
    } else {
        game_options.change_background_color = false;
        document.documentElement.style.setProperty('--background_opacity', 0);
    }

    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_skip_play_button(option) {
    const checkbox = document.getElementById("options_skip_play_button");
    if(checkbox.checked || option) {
        game_options.skip_play_button = true;
    } else {
        game_options.skip_play_button = false;
    }
    
    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_mofu_mofu_mode(option) {
    const checkbox = document.getElementById("options_mofu_mofu_mode");

    if(option !== undefined) {
        checkbox.checked = option;
    }

    if(checkbox.checked) {
        game_options.mofu_mofu_mode = true;
        global_flags.is_mofu_mofu_enabled = true;
    } else {
        game_options.mofu_mofu_mode = false;
        global_flags.is_mofu_mofu_enabled = false;
    }
}

function option_do_enemy_onhit_animations(option) {
    const checkbox = document.getElementById("options_do_enemy_onhit_animations");
    if(checkbox.checked || option) {
        game_options.do_enemy_onhit_animations = true;
    } else {
        game_options.do_enemy_onhit_animations = false;
    }
    
    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_hide_max_level_skills(option) {
    const checkbox = document.getElementById("options_hide_max_level_skills");
    if(checkbox.checked || option) {
        game_options.hide_max_level_skills = true;
        document.documentElement.style.setProperty('--maxxed_skill_display', 'none');
    } else {
        game_options.hide_max_level_skills = false;
        document.documentElement.style.setProperty('--maxxed_skill_display', 'block');
    }
    
    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_use_text_outlines_for_tooltips(option) {
    const checkbox = document.getElementById("options_tooltip_outline");
    if(checkbox.checked || option) {
        game_options.use_text_outlines_for_tooltips = true;
        document.documentElement.style.setProperty('--outline_white', document.documentElement.style.getPropertyValue("--outline_white_default"));
        document.documentElement.style.setProperty('--outline_black', document.documentElement.style.getPropertyValue("--outline_white_default"));
    } else {
        game_options.use_text_outlines_for_tooltips = false;
        document.documentElement.style.setProperty('--outline_white', '0');
        document.documentElement.style.setProperty('--outline_black', '0');
    }
    
    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_use_text_outlines_for_bars(option) {
    const checkbox = document.getElementById("options_bar_outline");
    if(checkbox.checked || option) {
        game_options.use_text_outlines_for_bars = true;
        document.getElementById("character_xp_value").classList.add("outline_black_static");
        document.getElementById("character_stamina_value").classList.add("outline_black_static");
        document.getElementById("character_mana_value").classList.add("outline_black_static");
        document.getElementById("character_health_value").classList.add("outline_black_static");
    } else {
        game_options.use_text_outlines_for_bars = false;
        document.getElementById("character_xp_value").classList.remove("outline_black_static");
        document.getElementById("character_stamina_value").classList.remove("outline_black_static");
        document.getElementById("character_mana_value").classList.remove("outline_black_static");
        document.getElementById("character_health_value").classList.remove("outline_black_static");
    }
    
    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_do_dynamic_loot_message(option) {
    const checkbox = document.getElementById("options_dynamic_message");
    clear_loot_information(); //reset it in both cases

    if(option !== undefined) {
        checkbox.checked = option;
    }

    if(checkbox.checked) {
        game_options.do_dynamic_loot_message = true;
    } else {
        game_options.do_dynamic_loot_message = false;
    }
}


/**
 * Main translation wrapper. Supports 3 text placeholders:
 * 
 * {%param(value)%}, which requires additional array of params and inserts them at specified order
 * 
 * {%translation(key)%}, which is self explanatory
 * 
 * and {%dynamic(key)%}, which dynamically selects string based on the key, requires manual setup for each (see get_dynamic_translation function);
 * intended mostly for smaller text inserts based on age/race/gender/height
 * @param {*} text_id 
 * @param {*} params
 * @returns 
 */
function translate(text_id, params = []) {    
    let text = translationManager.getText(text_id, language);
    const regex = /\{%\s*(\w+)\s*(?:\(([^)]*)\))?\s*%\}/g; //scary stuff

    text = text.replace(regex, (_, name, value) => {
        if(name === "param") {
            return params[value] ?? "";
        } else if(name === "dynamic") {
            return translationManager.getText("dynamic " + get_dynamic_translation(value), language);
        } else if(name === "translation") {
            return translationManager.getText(value, language);
        }
    });

    return text;
}

function get_dynamic_translation(key) {
    const bio = character.getBioComponent();
    const race = playable_races[bio.race];

    //REMEMBER THAT RETURNED VALUES ARE KEYS, NOT RAW TEXT, SO RELEVANT TRANSLATION IS NEEDED IN LOCALES
    switch(key) {
        case "HeroName":
            return character.name;
        case "gendered playful":
            return bio.gender === "male" ? (bio.age === "middle-aged" ? "Jii-san" : "Onii-san") : (bio.age === "middle-aged" ? "Baa-san" : "Onee-san");
        case "gendered teasing":
            return bio.gender === "male" ? "boy" : "girl";
        case "adjective playful":
            if(race.tags.scaly) {
                return "shiny";
            } else if(race.tags.kemonomimi) {
                return "fluffy";
            } else if(race.race_id === "dwarf") {
                return "short";
            } else if(race.race_id === "elf") {
                return "sharp-eared";
            } else {
                return "cute";
            }
        case "dwarven offensive":
            if(race.tags.scaly) {
                return "taildragger";
            } else if(race.tags.kemonomimi) {
                return "fleabag";
            } else if(race.race_id === "half-dwarf" || race.race_id === "half-elf") {
                return "mutt";
            } else if(race.race_id === "elf") {
                return "knife-ear";
            } else if(race.race_id === "human") {
                return "hairless ape";
            } else {
                return "idiot";
            }
    }
}

function get_current_dialogue(alternative_source) {
    let target_registry;
    let source = alternative_source || current_dialogue_source;
    if(source.type === "npc") {
        target_registry = NPCRegistry;
    } else if(source.type === "interactable") {
        target_registry = interactableRegistry;
    } else {
        throw new Error(`Incorrect dialogue source type, "${source.type}" is not valid!`);
    }

    return target_registry.get(source.id).getDialogueComponent()
}

function update_pathing() {
    pathfinder = new Pathfinder();
    pathfinder.fill_connections(locations);
    travel_times = {};
    travel_times[current_location.id] = pathfinder.find_shortest_paths(current_location.id);
}

/**
 * Changes current_location value without triggering a full location change
 * @param {String} location_key 
 */
function change_current_location(location_key) {
    current_location = locations[location_key];
}

/**
 * 
 * @param {Object} params
 * @param {Event} params.event
 * @param {Boolean} params.skip_combat used to not call start_combat function, used in loading as it's only called after 'PLAY' button is clicked
 */
function change_location({location_id, event, skip_travel_time = false, do_quest_events = true, skip_combat = false}) {
    if(event?.target.classList.contains("fast_travel_removal_button")) {
        return;
    }

    const previous_location = current_location;
    let location = locations[location_id] || current_location;

    if(location_id !== current_location?.name && !location.canBeStarted(get_context())) {
        //refuse to change location if it's finished and it's not the current one
        return;
    }

    if(current_combat) {
        end_combat();
    }

    if(!location) {
        throw `No such location as "${location_id}"`;
    }

    if(do_quest_events) {
        do_quest_event({
            quest_event_type: "enter_location",
            quest_event_target: location.id,
            quest_event_count: 1,
        });
    } 

    if(typeof current_location !== "undefined" && current_location.id !== location.id){
        //so it's not called when initializing the location on page load or on reloading current location due to new unlocks
        log_message(`[ Entering ${location.name} ]`, "message_travel");
    }

    if(location.crafting) {
        update_displayed_crafting_recipes();
    }

    clear_loot_information();
    
    current_location = location;

    if(!pathfinder) {
        pathfinder = new Pathfinder();
        pathfinder.fill_connections(locations);
    }

    if(!travel_times[current_location.id]) {
        travel_times[current_location.id] = pathfinder.find_shortest_paths(current_location.id);
    }

    if(previous_location && !skip_travel_time) {
        progress_time({value: travel_times[previous_location.id][current_location.id], source: "travel"});
    }

    update_displayed_temperature();
    if(game_options.change_background_color) {
        set_light_based_background_color(!current_location.is_under_roof);
    }
    
    character.updateStatsAndDisplay();

    if(current_location.tags.safe_zone) { 
        update_displayed_normal_location(current_location);
    } else {
        update_displayed_combat_location(current_location);
        if(!skip_combat) {
            start_combat();
        }

        if(!current_location.is_challenge) {
            last_combat_location = current_location.id;
        }
    }

    if(current_location.housing?.isUnlocked()) {
        unlocked_beds[location_id] = true;
    }

    process_rewards({rewards: current_location.entrance_rewards});
}

function handle_location_icon_click() {
    if(current_location.housing && current_location.housing.isUnlocked()) {
        return;
        //nothing
    } else if(favourite_locations[current_location.id]) {
        remove_location_from_favourites({location_id: current_location.id, update_choices: false});
    } else {
        add_location_to_favourites({location_id: current_location.id});
    }
}

/**
 * 
 * @param {Object} selected_activity - {id} of activity in Location's activities list??
 */
function start_activity(selected_activity) {
    current_activity = Object.assign({},current_location.activities[selected_activity]);
    current_activity.id = selected_activity;

    if(!activities[current_activity.activity_name]) {
        throw `No such activity as ${current_activity.activity_name} could be found`;
    }

    if(activities[current_activity.activity_name].type === "JOB") {
        if(!can_work(current_activity)) {
            current_activity = null;
            return;
        }
    } else if(activities[current_activity.activity_name].type === "TRAINING") {
        if(!can_work(current_activity)) {
            current_activity = null;
            return;
        }
    } else if(activities[current_activity.activity_name].type === "GATHERING") { 
        
        let has_proper_tool = !activities[current_activity.activity_name].required_tool_type || character.getEquipment()[activities[current_activity.activity_name].required_tool_type];
        //just check if slot is not empty

        if(!has_proper_tool) {
            log_message("You need to equip a proper tool to do that!");
            current_activity = null;
            return;
        }
    } else throw `"${activities[current_activity.activity_name].type}" is not a valid activity type!`;

    current_activity.earnings = 0;
    current_activity.gathering_time = 0;
    current_activity.gathered_materials = {};
    current_activity.gathering_time_needed = current_activity.getActivityEfficiency().gathering_time_needed;

    add_to_content_stack({content_type: "activity", data: {activity: current_activity}});

    //start_activity_display(current_activity);
}

function end_activity() {
    
    log_message(`%HeroName% finished ${current_activity.activity_name}`, "activity_finished");
    
    if(current_activity.earnings) {
        log_message(`%HeroName% earned ${format_money(current_activity.earnings)}`, "activity_money");
        add_money_to_character(current_activity.earnings);
    }

    if(current_activity.gathered_materials) {
        const loot = []; 
        Object.keys(current_activity.gathered_materials).forEach(mat_key => {
            loot.push({item_id: mat_key, count: current_activity.gathered_materials[mat_key]});
        });

        if(!game_options.do_dynamic_loot_message) {
            process_current_loot({loot_list: loot, is_summary: true});
        }
    }
    end_activity_animation(); //clears the "animation"
    current_activity = null;
    clear_loot_information();
    remove_from_content_stack(content_stack_removal_options.TOP);
}

/**
 * Starts selected action, checks conditions if applicable, launches action animations
 * @param {String} action_key
 * @param {String} source either "location" or "dialogue"
 * @returns 
 */
function start_game_action(action_key, event) {
    current_game_action = action_key;
    let game_action;
    if(current_dialogue_source.id) {
        game_action = get_current_dialogue().actions[action_key];
    } else{
        game_action = current_location.actions[action_key];
    }
    let conditions_status; //[0,...,1]

    if(current_dialogue_source.type === "npc") {
        add_to_content_stack({content_type:"action", data: {npc_id: current_dialogue_source.id, action_key: action_key}});
        start_game_action_display({npc_id: current_dialogue_source.id, action_key: action_key});
    } else if(current_dialogue_source.type === "interactable") {
        add_to_content_stack({content_type:"action", data: {interactable_id: current_dialogue_source.id, action_key: action_key}});
        start_game_action_display({interactable_id: current_dialogue_source.id, action_key: action_key});
    } else {
        start_game_action_display({action_key: action_key});
    }

    if(!game_action.canBeStarted(get_context())) {
        finish_game_action({action_key, conditions_status: -1, dialogue_source: current_dialogue_source});
        return;
    }
    
    if(!game_action.check_conditions_on_finish) {
        conditions_status = game_action.getConditionsStatus(get_context());

        if(conditions_status == 0) {
            finish_game_action({action_key, conditions_status: 0, dialogue_source: current_dialogue_source});
            return;
        }
    }

    if(event && game_action.floating_click_effects) {
        const random_effect = game_action.floating_click_effects[Math.floor(Math.random()*game_action.floating_click_effects.length)];
        create_floating_effect(random_effect, {x: event.pageX, y: event.pageY});
    }

    if(game_action.attempt_duration > 0) {
        let current_iterations = game_action.keep_progress?game_action.accumulated_progress:0;
        const total_iterations = game_action.attempt_duration/0.1;

        //kept in a variable rather than passed inline, so the interval can be re-armed at a new speed without losing the progress
        game_action_tick = ()=>{
            if(current_iterations >= total_iterations - 1) {
                stop_game_action_interval();
                finish_game_action({action_key, conditions_status, dialogue_source: current_dialogue_source});
            }

            current_iterations++;
            if(game_action.keep_progress) {
                game_action.accumulated_progress = current_iterations;
            }
            update_game_action_progress_bar(current_iterations/total_iterations);
        };
        game_action_interval = setInterval(game_action_tick, game_action_period());
    } else {
        update_game_action_progress_bar(1);
        finish_game_action({action_key, conditions_status, dialogue_source: current_dialogue_source});
    }
}

//the action ticker's period at the current speed
function game_action_period() {
    return 1000 * 0.1 / tickrate;
}

function stop_game_action_interval() {
    clearInterval(game_action_interval);
    game_action_interval = undefined;
    game_action_tick = undefined;
}

//re-arms the running action at the current speed, used for speed changing in dev mode
function rearm_game_action_interval() {
    if(!game_action_tick) {
        return;
    }
    clearInterval(game_action_interval);
    game_action_interval = setInterval(game_action_tick, game_action_period());
}
/**
 * Handles the finish, successful or not, of a game action. Not to be mistaken for end_game_action
 * @param {String} action_key 
 * @param {Number} conditions_status
 * @param {String} dialogue_source optional, only passed if action is from dialogue instead of from location
 */
function finish_game_action({action_key, conditions_status, dialogue_source}){
    end_activity_animation(true);

    let action;
    let dialogue_id;
    let dialogue = dialogue_source.id ? get_current_dialogue(dialogue_source) : null;
    if(dialogue) {
        action = dialogue.actions[action_key];
        dialogue_id = dialogue.id;
    } else {
        action = current_location.actions[action_key];
    }

    if(typeof conditions_status === 'undefined') {
        if(dialogue) {
            conditions_status = dialogue.actions[action_key].getConditionsStatus(get_context());
        } else {
            conditions_status = current_location.actions[action_key].getConditionsStatus(get_context());
        }
    }
    
    let result_message = 'If you see this, Miktaew screwed something up. Whoops!';

    if(conditions_status == -1) {
        //not meeting requirements to begin
        result_message = action.failure_texts.unable_to_begin[Math.floor(action.failure_texts.unable_to_begin.length * Math.random())];
    } else if(conditions_status == 0) {
        //lost by failing to meet conditions, nothing to check, deal with it
        result_message = action.failure_texts.conditional_loss[Math.floor(action.failure_texts.conditional_loss.length * Math.random())];
    } else {
        const action_result = get_game_action_result({action_key, conditions_status, dialogue_source});
        let is_won = false;
        if(action_result > Math.random()) {
            //win

            result_message = translate(action.getSuccessText({character}));
            if(!action.getAvailabilityComponent().isRepeatable()) {
                lock_action({dialogue_key: dialogue_id, location_key: current_location.id, action_key});
            } else {
                action.completion_count++;
            }
            process_rewards({rewards: action.rewards, source_type: "action", source_name: dialogue_source.id || current_location.id});
            process_mixed_rewards({mixed_rewards: action.mixed_rewards, source_type: "action", source_name: dialogue_source.id || current_location.id});
            is_won = true;
        } else {
            //random loss

            const lines = action.failure_texts.random_loss;
            result_message = lines?.length
                ? lines[Math.floor(lines.length * Math.random())]
                : result_message;

            process_rewards({rewards: action.failure_rewards, source_type: "action", source_name: dialogue_source.id || current_location.id});
            process_mixed_rewards({mixed_rewards: action.mixed_failure_rewards, source_type: "action", source_name: dialogue_source.id || current_location.id});
        }

        const success_conditions = action.getAvailabilityComponent().success_conditions;
        const start_conditions = action.getAvailabilityComponent().start_conditions;

        /*
        handled in conditions processing instead...
        if(success_conditions[0]?.money?.remove) {
            character.money -= success_conditions[0].money.number;
            update_displayed_money();
        }
        */
        Object.keys(success_conditions[0]?.items_by_id || {}).forEach(item_id => {
            //no need to check if they are in inventory, as without them action would have been conditionally failed before reaching here
            if(success_conditions[0].items_by_id[item_id].remove) {
                character.removeFromInventory([{item_key: item_templates[item_id].getInventoryKey(), item_count: success_conditions[0].items_by_id[item_id].count}]);
            }
        });
        Object.keys(start_conditions.items_by_id || {}).forEach(item_id => {
            //again no need to check
            if(start_conditions.items_by_id[item_id].remove_on_success && is_won || start_conditions.items_by_id[item_id].remove_on_fail && !is_won) {
                character.removeFromInventory([{item_key: item_templates[item_id].getInventoryKey(), item_count: start_conditions.items_by_id[item_id].count}]);
            }
        });
    }

    update_game_action_finish_button();

    if(!dialogue_source.id) {
        set_game_action_finish_text(result_message);
    } else {
        pass_data_down_the_content_stack({data: {upstack_result_message: result_message}});

        if(action.attempt_duration == 0) { //if action is instant, just jump back to dialogue without bothering with display of results, leave that stuff to dialogue answer
            remove_from_content_stack(content_stack_removal_options.TOP);
        }
    }
}

/**
 * Handles quitting a game action, no matter the results. Not to be mistaken for finish_game_action which deals with what happens on timer finish (and with the results)
 */
function end_game_action() {
    end_activity_animation();
    stop_game_action_interval();
    current_game_action = null;
    if(current_dialogue_source.id) {
        remove_from_content_stack(content_stack_removal_options.TOP);
    } else {
        change_location({location_id: current_location.id, skip_travel_time: true});
    }
}

/**
 * 
 * @param {String} action_key 
 * @param {Number} conditions_status assumed to be more than 0
 * @param {String} dialogue_key
 * @returns {Boolean} did_succeed
 */
function get_game_action_result({action_key, conditions_status, dialogue_source}) {
    let action;
    if(dialogue_source.id) {
        action = get_current_dialogue().actions[action_key];
    } else {
        action = current_location.actions[action_key];
    }
    if(action.success_chances.length == 1) {
        return action.success_chances[0];
    } else if(conditions_status == 1 && action.success_chances[1]) {
        return action.success_chances[1];
    } else {
        return action.success_chances[0] + (action.success_chances[1]-action.success_chances[0]) * conditions_status;
    }
}

/**
 * @description Globally unlocks an activity and adds a proper message to the message log, local children might still need to be unlocked separately. NOT called on loading a save.
 * @param {String} activity_id
 */
function unlock_global_activity({activity_id}) {
    if(!activities[activity_id].isUnlocked()){
        activities[activity_id].setUnlocked();
        
        let message = "";
        if(activities[activity_id].unlock_text) {
           message = rtp(activities[activity_id].unlock_text)+":\n";
        }
        log_message(message + `Gained the ability of "${activities[activity_id].name}"`, "activity_unlocked");
    }
}

/**
 * @description Unlocks an activity and adds a proper message to the message log
 * @param {Object} activity_data {activity, location_name}
 */
function unlock_activity(activity_data) {
    if(!activity_data.activity.isUnlocked()){
        activity_data.activity.setUnlocked();
        
        if(!activity_data.skip_message) {
            let message = "";
            if(locations[activity_data.location].activities[activity_data.activity.activity_id].unlock_text) {
                message = locations[activity_data.location].activities[activity_data.activity.activity_id].unlock_text+":\n";
            }

            if(
                (activities[activity_data.activity.activity_name].type !== "GATHERING" || global_flags.is_gathering_unlocked) 
                && 
                activities[activity_data.activity.activity_name].isUnlocked()
                &&
                activities[activity_data.activity.activity_name].base_skills_names.filter(skill_id => skills[skill_id].isUnlocked()).length > 0
            ) {
                log_message(message + `Unlocked activity "${activity_data.activity.activity_name}" in location "${activity_data.location}"`, "activity_unlocked");
            }
        }
        
    }
}

function unlock_action(action_data) {
    if(!action_data.action.isUnlocked()) {
        action_data.action.setUnlocked();
            
        if(!action_data.skip_message) {
            let message = "";
            if(action_data.location) {
                if(action_data.action.unlock_text) {
                    message = action_data.action.unlock_text+":\n";
                    log_message(message + `Unlocked action "${action_data.action.action_name}" in location "${action_data.location}"`, "activity_unlocked");
                }
            } else if(action_data.dialogue) {
                const action = dialogues[action_data.dialogue].actions[action_data.action.action_id];
                if(action.unlock_text) {
                    message = action.unlock_text+":\n";
                    log_message(message + `Unlocked action "${action_data.action.action_name}" with "${action_data.npc}"`, "activity_unlocked");
                }
            }
        }
    }
}

function lock_action({location_key, dialogue_key, action_key}) {
    if(dialogue_key) {
        dialogues[dialogue_key].actions[action_key].setFinished();
    } else  {
        locations[location_key].actions[action_key].setFinished();
    }
}

function add_money_to_character(money_num) {
    character.money += money_num;
    update_displayed_money();
}

/**
 * @description Handles health change from beneficial and harmful sources
 * @param {Object} params
 * @param {Number} params.ammount 
 * @param {Boolean} params.add_xp 
 * @param {Number} params.xp_to_add skippable
 * @returns 
 */
function update_health({ammount_to_restore = 0, ammount_to_loose = 0, add_xp = true} = {}) {

    if(!ammount_to_restore && !ammount_to_loose) {
        //no change, nothing to do
        return;
    }

    //actual change: smaller between missing and balance of lose/restoration
    const actual_health_change = Math.min(full_stats.max_health - full_stats.health, ammount_to_restore-ammount_to_loose);
    //actual healing: smaller between missing+lose and restoration
    const actual_healing_done = Math.min(full_stats.max_health - full_stats.health + ammount_to_loose, ammount_to_restore);

    //anything changed - update health and display
    if(actual_health_change) {
        full_stats.health += actual_health_change;

        update_displayed_health();
    }

    //anything actually healed - add xp
    if(actual_healing_done && add_xp && actual_healing_done > 0) {
        add_xp_to_skill({skill: skills["Regeneration"], xp_to_add: actual_healing_done});
    }

    //out of hp - set hp to 0, kill
    if(full_stats.health <= 0) {
        full_stats.health = 0;
        kill_player({is_combat: "parent_location" in current_location});
    }
}

//single tick of resting
function do_resting() {
    if(full_stats.health < full_stats.max_health) {
        const resting_heal_ammount =  Math.round(Math.max(full_stats.max_health * 0.01, 2) * (1 + 3*character.getTotalSkillLevel("Regeneration")/skills["Regeneration"].max_level));

        update_health({ammount_to_restore: resting_heal_ammount});
    }

    if(full_stats.stamina < full_stats.max_stamina) {
        const resting_stamina_ammount = Math.round(Math.max(full_stats.max_stamina/120, 2));
        //todo: scale it with skill as well

        full_stats.stamina += (resting_stamina_ammount);
        if(full_stats.stamina > full_stats.max_stamina) {
            full_stats.stamina = full_stats.max_stamina;
        } 
        
        update_displayed_stamina();
    }
}

function do_sleeping() {
    if(full_stats.health < full_stats.max_health) {
        const sleeping_heal_ammount = Math.round(Math.max(full_stats.max_health * 0.04, 5) * (1 + character.getTotalSkillLevel("Sleeping")/skills["Sleeping"].max_level) * (1 + 3*character.getTotalSkillLevel("Regeneration")/skills["Regeneration"].max_level));
        
        update_health({ammount_to_restore: sleeping_heal_ammount});
    }

    if(full_stats.stamina < full_stats.max_stamina) {
        const sleeping_stamina_ammount = Math.round(Math.max(full_stats.max_stamina/30, 5) * (1 + character.getTotalSkillLevel("Sleeping")/skills["Sleeping"].max_level));

        full_stats.stamina += (sleeping_stamina_ammount);
        if(full_stats.stamina > full_stats.max_stamina) {
            full_stats.stamina = full_stats.max_stamina;
        } 
        update_displayed_stamina();
    }
}

function start_sleeping() {
    start_sleeping_display();
    is_sleeping = true;

    last_location_with_bed = current_location.id;
}

function end_sleeping() {
    is_sleeping = false;
    change_location({location_id: current_location.id, skip_travel_time: true});
    end_activity_animation();
}

function start_reading(book_key) {
    
    const book_id = is_JSON(book_key)?JSON.parse(book_key).id:book_key;
    if(current_location?.tags.combat_zone) {
        return; //no reading in combat areas
    }

    if(is_reading === book_id) {
        end_reading();
        return; 
        //reading the same one, cancel
    } else if(is_reading) {
        end_reading();
    }

    if(item_templates[book_id].isFinished()) {
        return; //already read
    }

    if(is_sleeping) {
        end_sleeping();
    }
    if(current_activity) {
        end_activity();
    }


    is_reading = book_id;
    start_reading_display(book_id);

    update_displayed_book(is_reading);
}

function end_reading() {
    change_location({location_id: current_location.id, skip_travel_time: true});
    end_activity_animation();
    
    const book_id = is_reading;
    is_reading = null;

    update_displayed_book(book_id);
}

function do_reading() {
    item_templates[is_reading].addProgress();

    update_displayed_book(is_reading);
    const book = book_stats[is_reading];
    add_xp_to_skill({skill: skills["Literacy"], xp_to_add: book.literacy_xp_rate});

    if(item_templates[is_reading].isFinished()) {
        log_message(`Finished the book "${is_reading}"`);
        update_booklist_entry(is_reading, true);
        end_reading();

        character.addBookBonus(book.bonuses);
        character.updateStatsAndDisplay();
        process_rewards({rewards: book.rewards});
    }
}

function get_current_book() {
    return is_reading;
}


/**
 * processes rewards and logs all necessary messages
 * @param {Object} rewards_data
 * @param {Object} rewards_data.rewards //the standard object with rewards
 * @param {String} rewards_data.source_type //location, gameAction, textline
 * @param {Boolean} rewards_data.is_first_clear //exclusively for location rewards (and only for a single message to be logged)
 * @param {Boolean} rewards_data.inform_overall //if unlocks are to be logged
 * @param {Boolean} rewards_data.inform_textline //if textline unlock is to be logged (requires inform_overall to also be true)
 * @param {String} rewards_data.source_name //in case it's needed for logging a message
 * @param {Boolean} rewards_data.only_unlocks //processes only unlock-type rewards (skips money, item, etc; doesn't skip rep)
 */
function process_rewards({rewards = {}, source_type, source_name, is_first_clear, inform_overall = true, inform_textline = true, only_unlocks = false, is_from_loading = false}) {
   
    if(rewards.chance && (Math.random() > rewards.chance)) {
        return;
    }

    let was_any_location_availability_changed = false;
    let is_current_location_reload_needed = false;
    if(rewards.messages && !is_from_loading) {
        for(let i = 0; i < rewards.messages.length; i++) {
            log_message(rewards.messages[i]);
        }
    }

    if(rewards.progress_timer) {
        progress_time({value: rewards.progress_timer});
        if(inform_overall) {
            log_message(`Some time has passed...`);
        }
    }

    if(rewards.purge_debuffs) {
        let purged = 0;

        Object.keys(active_effects).forEach(key => {
            if(active_effects[key].tags.debuff) {
                delete active_effects[key];
                purged++;
            }
        });

        if(purged) {
            update_displayed_effects();
            character.addActiveEffectBonus(active_effects);
            character.updateStatsAndDisplay();
        }

        if(inform_overall && purged) {
            log_message(`You feel healthier`);
        }
    }

    if(rewards.money && typeof rewards.money === "number" && !only_unlocks) {
        if(inform_overall) {
            log_message(`%HeroName% earned ${format_money(rewards.money)}`);
        }
        add_money_to_character(rewards.money);
    }

    if(rewards.xp && typeof rewards.xp === "number" && !only_unlocks) {
        if(source_type === "location") {
            if(inform_overall) {
                if(is_first_clear) {
                    log_message(`Obtained ${rewards.xp}xp for clearing ${source_name} for the first time`, "location_reward");
                } else if(game_options.do_dynamic_loot_message){
                    log_location_xp(current_xp, source_name);
                } else {
                    log_message(`Obtained additional ${rewards.xp}xp for clearing ${source_name}`, "location_xp_reward");
                }
            }
        } else {
            //other sources
            log_message(`Gained ${rewards.xp}xp`, "location_reward");
        }
        add_xp_to_character(rewards.xp);
    }

    if(rewards.skill_xp && !only_unlocks) {
        Object.keys(rewards.skill_xp).forEach(skill_key => {
            if(typeof rewards.skill_xp[skill_key] === "number") {
                if(inform_overall) {
                    log_message(`%HeroName% gained ${rewards.skill_xp[skill_key]}xp to ${skills[skill_key].getName()}`);
                }
                add_xp_to_skill({skill: skills[skill_key], xp_to_add: rewards.skill_xp[skill_key], cap_gained_xp: false});
            }
        });
    }

    if(rewards.items && !only_unlocks) {
        for(let i = 0; i < rewards.items.length; i++) {
            const entry = rewards.items[i];
            const is_bare_name = typeof entry === "string";
            const item_id = is_bare_name ? entry : entry.item;
            const template = item_templates[item_id];

            if(!template) {
                console.error(`No such item as "${item_id}" - reward skipped.`);
                continue;
            }

            const count = is_bare_name ? 1 : (entry.count || 1);
            const quality = is_bare_name ? undefined : entry.quality;

            const item = quality ? getItem({...template, quality}) : template;

            log_message(`%HeroName% obtained "${item.getName()} x${count}"`);
            character.addToInventory([{item_key: item.getInventoryKey(), count}]);
        }
    }

    if(rewards.active_effects && !only_unlocks) {
        Object.keys(rewards.active_effects).forEach(effect_key => {
            log_message(`%HeroName% obtained became subjected to ${effect_templates[effect_key].name}`);
            add_active_effect(effect_key, rewards.active_effects[effect_key]);
        });
    }
    
    if(rewards.locations) {
        for(let i = 0; i < rewards.locations.length; i++) {
            was_any_location_availability_changed = 
                unlock_location({location: locations[rewards.locations[i].location], skip_message: (inform_overall && rewards.locations[i].skip_message || is_from_loading)}) 
                || was_any_location_availability_changed;
                
        }
    }

    if(rewards.flags) {
        for(let i = 0; i < rewards.flags.length; i++) {
            const flag = global_flags[rewards.flags[i]];
            global_flags[rewards.flags[i]] = true;
            if(!flag && flag_unlock_texts[rewards.flags[i]] && inform_overall) {
                log_message(`${flag_unlock_texts[rewards.flags[i]]}`, "activity_unlocked");
            }
        }
    }

    if(rewards.textlines) {
        for(let i = 0; i < rewards.textlines.length; i++) {
            let any_unlocked = false;
            
            const dialogue = dialogues[rewards.textlines[i].dialogue || rewards.textlines[i].npc];
            for(let j = 0; j < rewards.textlines[i].lines.length; j++) {
                if(!dialogue.textlines[rewards.textlines[i].lines[j]].isUnlocked()) {
                    any_unlocked = true;
                    dialogue.textlines[rewards.textlines[i].lines[j]].setUnlocked();
                }
            }

            if(any_unlocked && inform_textline && inform_overall && !rewards.textlines[i].skip_message && source_name !== rewards.textlines[i].dialogue) {
                if(dialogue_owners["npc"][dialogue.name]) {
                    log_message(`You should talk to ${NPCRegistry.get(dialogue_owners["npc"][dialogue.name]).getName({is_mofu_mofu_enabled: global_flags.is_mofu_mofu_enabled})}`, "dialogue_unlocked");
                } else if(dialogue_owners["interactables"][dialogue.name]) {
                    log_message(`You should check ${interactableRegistry.get(dialogue_owners["interactable"][dialogue.name]).getName({is_mofu_mofu_enabled: global_flags.is_mofu_mofu_enabled})}`, "dialogue_unlocked");
                }
            }
        }
    }

    if(rewards.npcs) {
        for(let i = 0; i < rewards.npcs?.length; i++) {
            const npc = NPCRegistry.get(rewards.npcs[i].npc);
            if(!npc.isUnlocked()) {
                npc.setUnlocked();
                if(!rewards.npcs[i].skip_message) {
                    log_message(`You can now interact with ${npc.name}`, "activity_unlocked");
                }
            }
        }
    }

    if(rewards.dialogues) {
        for(let i = 0; i < rewards.dialogues?.length; i++) {
            const dialogue = dialogues[rewards.dialogues[i]]
            if(!dialogue.isUnlocked()) {
                dialogue.setUnlocked();
                log_message(`You can now talk with ${dialogue.name}`, "activity_unlocked");
            }
        }
    }

    if(rewards.traders) { 
        for(let i = 0; i < rewards.traders.length; i++) {
            const trader = traders[rewards.traders[i].trader];
            if(!trader.isUnlocked()) {
                trader.setUnlocked();
                if(!rewards.traders[i].skip_message) {
                    if(trader.getUnlockMessage()) {
                        log_message(trader.getUnlockMessage(), "activity_unlocked");
                    } else {
                        log_message(`You can now trade with ${trader.name}`, "activity_unlocked");
                    }
                }
            }
        }
    }

    if(rewards.housing) {
        for(let i = 0; i < rewards.housing.length; i++){
            locations[rewards.housing[i]].housing.setUnlocked();

            if(favourite_locations[rewards.housing[i]]) {
                //unfavourite the location as it will be added to fast travel anyways due to having housing=true
                remove_location_from_favourites({location_id: rewards.housing[i]});
            }
        }
    }

    if(rewards.crafting) {
        for(let i = 0; i < rewards.crafting.length; i++) {
            locations[rewards.crafting[i]].crafting.setUnlocked();
            log_message(`You can now use a crafting station in ${locations[rewards.crafting[i]].name}`, "activity_unlocked");
        }
    }

    if(rewards.global_activities) {
        for(let i = 0; i < rewards.global_activities?.length; i++) {
            unlock_global_activity({activity_id: rewards.global_activities[i]});
        }
    }

    if(rewards.activities) {
        for(let i = 0; i < rewards.activities?.length; i++) {
            if(!locations[rewards.activities[i].location].activities[rewards.activities[i].activity].tags?.gathering || global_flags.is_gathering_unlocked) {

                unlock_activity({location: locations[rewards.activities[i].location].name, 
                                activity: locations[rewards.activities[i].location].activities[rewards.activities[i].activity],
                                skip_message: is_from_loading,
                            });

            }
        }
    }

    if(rewards.actions) {
        for(let i = 0; i < rewards.actions?.length; i++) {
            if(rewards.actions[i].dialogue) {
                unlock_action({
                                dialogue: rewards.actions[i].dialogue,
                                action: dialogues[rewards.actions[i].dialogue].actions[rewards.actions[i].action],
                                skip_message: is_from_loading,
                            });
            } else if(rewards.actions[i].location){
                unlock_action({
                                location: locations[rewards.actions[i].location]?.name,
                                action: locations[rewards.actions[i].location].actions[rewards.actions[i].action],
                                skip_message: is_from_loading,
                            });
            }
        }
    }

    if(rewards.stances) {  
        for(let i = 0; i < rewards.stances.length; i++) {
            unlock_combat_stance(rewards.stances[i]);
        }
    }

    if(rewards.skills) {
        for(let i = 0; i < rewards.skills.length; i++) {
            if(!skills[rewards.skills[i]].isUnlocked()) {
                
                skills[rewards.skills[i]].setUnlocked();
                create_new_skill_bar(skills[rewards.skills[i]]);
                update_displayed_skill_bar(skills[rewards.skills[i]], false);
                if(inform_overall) {
                    log_message(`Unlocked new skill: ${skills[rewards.skills[i]].getName()}`);
                }

                if(source_type === "skill") {
                    if(!which_skills_affect_skill[rewards.skills[i]]) {
                        which_skills_affect_skill[rewards.skills[i]] = [];
                    }

                    if(skills[source_name]) {
                        which_skills_affect_skill[rewards.skills[i]].push(source_name);
                        //shouldn't cause issues, as it will only trigger on skill unlocks by other skills
                    } else {
                        console.error(`Tried to register skill "${source_name}" as related to "${rewards.skills[i]}", but the former does not exist!`);
                    }
                }

                //update all related skills; may be none if unlock was not from another skill, so need to check with '?'
                for(let j = 0; j < which_skills_affect_skill[rewards.skills[i]]?.length; j++) {
                    update_displayed_skill_bar(skills[which_skills_affect_skill[rewards.skills[i]][j]], false);
                }
            }
        }
    }

    if(rewards.recipes) {
        for(let i = 0; i < rewards.recipes.length; i++) {
            if(!recipes[rewards.recipes[i].category][rewards.recipes[i].subcategory][rewards.recipes[i].recipe_id].isUnlocked()) {
                recipes[rewards.recipes[i].category][rewards.recipes[i].subcategory][rewards.recipes[i].recipe_id].setUnlocked();
                if(inform_overall) {
                    log_message(`Unlocked new recipe: ${recipes[rewards.recipes[i].category][rewards.recipes[i].subcategory][rewards.recipes[i].recipe_id].name}`);
                }
            }
        }
    }

    if(rewards.quests) {
        for(let i = 0; i < rewards.quests.length; i++) {
            if(!questManager.isQuestActive(rewards.quests[i]) && !questManager.isQuestFinished(rewards.quests[i])) {
                questManager.startQuest({quest_id: rewards.quests[i]});
                if(inform_overall) {
                    //log_message(`Received a new quest: ${quests[rewards.quests[i]].getQuestName()}`);
                    //already done in quests
                }
            }
        }
    }

    if(rewards.quest_progress) {
        for(let i = 0; i < rewards.quest_progress.length; i++) {
            const quest_id = rewards.quest_progress[i].quest_id;
            const task_index = rewards.quest_progress[i].task_index;
            if(task_index == quests[quest_id].getCompletedTaskCount()) {
                if(quests[quest_id]?.quest_tasks[task_index]) {
                    questManager.finishQuestTask({quest_id: quest_id, task_index: task_index, skip_warning: true});
                } else {
                    console.warn(`Tried to complete ${task_index}'th task for quest '${quest_id}', but either quest or index does not exist!`);
                }
            }
        }
    }

    if(rewards.achievements) {
        let any = false;
        for(let i = 0; i < rewards.achievements.length; i++) {
            if(!achievements[rewards.achievements[i]].isFinished()) {
                achievements[rewards.achievements[i]].setFinished();
                any = true;
                character.addAchievementBonus(achievements[rewards.achievements[i]].bonuses);
                add_achievement_to_display(rewards.achievements[i]);
                log_message(`Unlocked a new achievement: "${translate(achievements[rewards.achievements[i]].name)}"`);
            }
        }

        if(any) {
            character.updateStatsAndDisplay();
            sort_displayed_achievements();
        }
    }

    if(rewards.locks) {
        if(rewards.locks.textlines) {
            Object.keys(rewards.locks.textlines).forEach(dialogue_key => {
                const dialogue = dialogues[dialogue_key];
                for(let i = 0; i < rewards.locks.textlines[dialogue_key].length; i++) {
                    dialogue.textlines[rewards.locks.textlines[dialogue_key][i]].setLocked();
                }
            });
        }
        if(rewards.locks.npcs) {
            for(let i = 0; i < rewards.locks.npcs.length; i++) {
                NPCRegistry.get(rewards.locks.npcs[i]).setLocked();
                if(current_location.npcs.includes(rewards.locks.npcs[i])) {
                    is_current_location_reload_needed = true;
                }
            }
        }
        if(rewards.locks.locations) {
            for(let i = 0; i < rewards.locks.locations.length; i++) {
                was_any_location_availability_changed = lock_location({location: locations[rewards.locks.locations[i]]}) || was_any_location_availability_changed;
            }
        }

        if(rewards.locks.quests) {
            for(let i = 0; i < rewards.locks.quests.length; i++) {
                questManager.finishQuest({quest_id: rewards.locks.quests[i], skip_rewards: true})
            }
        }
        if(rewards.locks.actions) {
            for(let i = 0; i < rewards.locks.actions.length; i++) {
                lock_action({
                            dialogue_key: rewards.locks.actions[i].dialogue,
                            location_key: rewards.locks.actions[i].location,
                            action_key: rewards.locks.actions[i].action
                        });
            }
        }
        if(rewards.locks.recipes) {
            for(let i = 0; i < rewards.locks.recipes.length; i++) {
                const locked = rewards.locks.recipes[i];
                recipes[locked.category][locked.subcategory][locked.recipe_id].setFinished();
            }
        }
    }

    if(rewards.reputation) {
        Object.keys(rewards.reputation).forEach(region => {
            ReputationManager.add_reputation({region, reputation: rewards.reputation[region]});
        });
        update_displayed_reputation();
    }

    if(was_any_location_availability_changed && !is_from_loading) {
        update_pathing();
        //shouldn't need any display updates
    }

    if(rewards.move_to && !only_unlocks) {
        if(source_type !== "action") {
            change_location({location_id: rewards.move_to.location});
        } else {
            //changes the current_location without breaking the action display (finishing it will trigger location reload anyway)
            change_current_location(rewards.move_to.location);
        }
    } else if(is_current_location_reload_needed) {
        change_location({location_id: current_location.id});
    }
}

/**
 * 
 * @param {Object} rewards_data
 * @param {Array} rewards_data.mixed_rewards [{chance_to_be_in_mix, rewards: [Rewards]}]
 */
function process_mixed_rewards({mixed_rewards, source_type, source_name, is_first_clear, inform_overall = true, inform_textline = true}) {
    const arr = mixed_rewards.rewards_array;

    const total_rewards = {};

    for(let i = 0; i < arr.length; i++) {
        if(arr[i].chance_to_be_in_mix && (Math.random() > arr[i].chance_to_be_in_mix)) {
            continue;
        }

        const selected_rewards = arr[i].possible_rewards[random_range(0, arr[i].possible_rewards.length-1)];

        if(selected_rewards.money) {
            total_rewards.money = (total_rewards.money || 0) + selected_rewards.money;
        }

        if(selected_rewards.xp) {
            total_rewards.xp = (total_rewards.xp || 0 ) + selected_rewards.xp;
        }

        if(selected_rewards.skill_xp) {
            if(!total_rewards.skill_xp) {
                total_rewards.skill_xp = {};
            }
            Object.keys(selected_rewards.skill_xp).forEach(skill_id => {
                total_rewards.skill_xp = (total_rewards.skill_xp || 0)  + selected_rewards.skill_xp[skill_id];
            });
        }

        if(selected_rewards.items) {
            if(!total_rewards.items) {
                total_rewards.items = [];
            }
            for(let i = 0; i < selected_rewards.items.length; i++) {
                if(typeof selected_rewards.items[i] === "string") {
                    total_rewards.items.push(selected_rewards.items[i]);
                } else {
                    let found = false;
                    for(let j = 0; j < total_rewards.items.length; j++) {
                        if(typeof total_rewards.items[j] === "string") {
                            continue;
                        } else {
                            if(total_rewards.items[j].item === selected_rewards.items[i].item && total_rewards.items[j].quality === selected_rewards.items[i].quality) {
                                found = true;
                                total_rewards.items[j].count = (total_rewards.items[j].count || 1) + (selected_rewards.items[i].count || 1);
                            }
                        }
                    }
                    if(!found) {
                        total_rewards.items.push(selected_rewards.items[i]);
                    }
                }
            }
        }

        //effect durations are summed
        if(selected_rewards.active_effects) {
            if(!total_rewards.active_effects) {
                total_rewards.active_effects = {};
            }
            Object.keys(selected_rewards.active_effects).forEach(effect_id => {
                total_rewards.active_effects[effect_id] = total_rewards.active_effects[effect_id] ?? 0;
                total_rewards.active_effects[effect_id] += selected_rewards.active_effects[effect_id];
            });
        }

        //unlocks can just be processed here since there's nothing to sum up anyway
        process_rewards({
            rewards: selected_rewards,
            source_type, source_name, is_first_clear, inform_overall, inform_textline, only_unlocks: true, is_from_loading: false,
        });
        
    }
    
    //non-unlock rewards get processed together because it looks better in message log; unlocks will go through it again, but won't do anything new
    process_rewards({
        rewards: total_rewards,
        source_type, source_name, is_first_clear, inform_overall, inform_textline, only_unlocks: false, is_from_loading: false,
    });
}


/**
 * 
 * @param {Object} data
 * @param {Object} data.delayed_rewards {id, delay} 
 */
function prepare_delayed_rewards({delayed_rewards, source_type, inform_textline, source_name}) {
    if(!pending_rewards[delayed_rewards.id]) {
        pending_rewards[delayed_rewards.id] = {delay: delayed_rewards.delay};
    } else {
        pending_rewards[delayed_rewards.id].delay = Math.min(delayed_rewards.delay, pending_rewards[delayed_rewards.id].delay);
    }

    pending_rewards[delayed_rewards.id].source = {source_type, inform_textline, source_name};
}

function tick_delayed_rewards(time_in_minutes = 1) {
    Object.keys(pending_rewards).forEach(key => {
        pending_rewards[key].delay -= (time_in_minutes ?? 1);

        if(pending_rewards[key].delay <= 0) {
            process_rewards({rewards: delayed_rewards[key], ...pending_rewards[key].source});
            delete pending_rewards[key];
        }
    });
}

/**
 * 
 * @param {*} selected_activity location activity property (job or training)
 * @returns if current time is within working hours
 */
function can_work(selected_activity) {
    //if can start at all
    if(!selected_activity.infinite) {
        if(selected_activity.availability_time){
            if(selected_activity.availability_time.end > selected_activity.availability_time.start) {
                //ends on the same day
                if(current_game_time.hour * 60 + current_game_time.minute > selected_activity.availability_time.end*60
                    ||  //too late
                    current_game_time.hour * 60 + current_game_time.minute < selected_activity.availability_time.start*60
                    ) {  //too early
                    
                    return false;
                }
                if(!selected_activity.availability_seasons?.includes(current_game_time.getSeason())) {
                    //can't be done in current season
                    return false;
                }  
            } else { //ends on the next day (i.e. working through the night)
                if(!selected_activity.availability_seasons?.includes(current_game_time.getSeason(1))) {
                    //ends on new season during which it's not available
                    return false;
                }  

                if(current_game_time.hour * 60 + current_game_time.minute > selected_activity.availability_time.start*60
                    //too late
                    ||
                    current_game_time.hour * 60 + current_game_time.minute < selected_activity.availability_time.end*60
                    //too early

                ) {  
                    return false;
                }
            }
        } else {
            if(!selected_activity.availability_seasons?.includes(current_game_time.getSeason())) {
                //can't be done in current season
                return false;
            }  
        }
    }

    return true;
}

/**
 * 
 * @param {} selected_job location job property
 * @returns if there's enough time to earn anything
 */
function enough_time_for_earnings(selected_job) {

    if(!selected_job.infinite) {
        //if enough time for at least 1 working period
        if(selected_job.availability_time.end > selected_job.availability_time.start) {
            //ends on the same day
            if(current_game_time.hour * 60 + current_game_time.minute + selected_job.gathering_time_needed - selected_job.gathering_time%selected_job.gathering_time_needed > selected_job.availability_time.end*60
                ||  //not enough time left for another work period
                current_game_time.hour * 60 + current_game_time.minute < selected_job.availability_time.start*60
                ) {  //too early to start (shouldn't be allowed to start and get here at all)
                return false;
            }
        } else {
            //ends on the next day (i.e. working through the night)
  
            if(!selected_job.availability_time.includes(current_game_time.getSeason(1))) {
                //ends on new season during which it's not available
                return false;
            } 

            if(current_game_time.hour * 60 + current_game_time.minute > selected_job.availability_time.start*60
                //timer is past the starting hour, so it's the same day as job starts
                && 
                current_game_time.hour * 60 + current_game_time.minute + selected_job.working_period  - selected_job.gathering_time%selected_job.gathering_time_needed > selected_job.availability_time.end*60 + 24*60
                //time available on this day + time available on next day are less than time needed
                ||
                current_game_time.hour * 60 + current_game_time.minute < selected_job.availability_time.start*60
                //timer is less than the starting hour, so it's the next day
                &&
                current_game_time.hour * 60 + current_game_time.minute + selected_job.working_period  - selected_job.gathering_time%selected_job.gathering_time_needed > selected_job.availability_time.end*60
                //time left on this day is not enough to finish
                ) {  
                return false;
            }
        }
    }

    return true;
}

/**
 * 
 * @param {String} npc_id 
 */
function start_dialogue(event) {
    const target = dialogue_div_to_talkable.get(event.target);
    if(target.tags.npc) {
        add_to_content_stack({content_type: "dialogue", data: {npc_id: target.id}});
    } else {
        add_to_content_stack({content_type: "dialogue", data: {interactable_id: target.id}});
    }
}

function end_dialogue() {
    current_dialogue_source = {};
    remove_from_content_stack(content_stack_removal_options.TOP);
}

function reload_normal_location() {
    update_displayed_normal_location(current_location);
}

/**
 * @description called when textline in dialogue is clicked
 * @param {String} textline_key 
 */
function start_textline(textline_key, origin){
    const dialogue = get_current_dialogue();
    const textline = dialogue.textlines[textline_key];

    if(!textline.canBeStarted(get_context())) {
        //this generally shouldn't be reachable:
        //handle everything with display_conditions, only use start_conditions for things like taking money from player
        return;
    }

    process_rewards({rewards: textline.rewards, source_type: "textline", inform_textline: false, source_name: current_dialogue_source.id});
    prepare_delayed_rewards({delayed_rewards: textline.delayed_rewards, source_type: "textline", inform_textline: false, source_name: current_dialogue_source.id});

    if(textline.otherUnlocks) {
        textline.otherUnlocks();
    }

    
    let text = get_textline_answer(textline);

    let data = {text: text};

    if(current_dialogue_source.type === "npc") {
        data.npc_id = current_dialogue_source.id;
    } else if(current_dialogue_source.type === "interactable") {
        data.interactable_id = current_dialogue_source.id;
    }

    if(textline.branches_into?.length) {
        //show branched textlines
        edit_content_stack_top({content_type: "dialogue", drop_text: true});
        add_to_content_stack({content_type: "dialogue_branch", data: {...data, textlines: textline.branches_into, branching_textline: textline_key}});
    } else {
        //show same level content

        if(origin) {
            //if what's displayed is a branch

            const dialogue = get_current_dialogue()
            const origin_line = dialogue.textlines[origin];

            if(origin_line.branch_behavior === branch_behaviors.DROP) {
                remove_from_content_stack(content_stack_removal_options.TOP);
            } else {
                const possible_branches = origin_line.branches_into.map(x => dialogue.textlines[x]);
                if(possible_branches.filter(x => x.canBeDisplayed(get_context())).length == 0) {
                    remove_from_content_stack(content_stack_removal_options.TOP);
                    //no branched lines available, drop down a level
                }
            } 
        }

        edit_content_stack_top({content_type: "dialogue_answer", text});
        switch_action_box_content();
    }
}

/**
 * Attaches context to textline's .getText()
 * @param {Textline} textline 
 * @returns textline answer
 */
function get_textline_answer(textline) {
    return textline.getText(get_context());
}

/**
 * 
 * @returns context for condition processing
 */
function get_context() {
    return {
        character,
        current_game_time,
        season: current_game_time.getSeason(),
        global_flags,
        height_values,
        playable_races,
        locations,
        current_location,
        quests,
        postcheck_function: process_conditions,
    }
}

function process_conditions(conditions) {
    if(conditions[0]?.money?.remove) {
        character.money -= conditions[0].money.number;
        update_displayed_money();
    }
}

function unlock_combat_stance(stance_id) {
    if(!stances[stance_id]) {
        console.warn(`Tried to unlock stance "${stance_id}", but no such stance exists!`);
        return;
    }

    if(!stances[stance_id].isUnlocked()) {
        log_message(`You have learned a new stance: "${stances[stance_id].name}"`, "location_unlocked");
    }
    stances[stance_id].setUnlocked();
    update_displayed_stance_list(current_stance);
}

function change_stance({stance_id, is_temporary = false}) {
    if(is_temporary) {
        if(!stances[stance_id]) {
            throw new Error(`No such stance as "${stance_id}"`);
        }
        if(!stances[stance_id].isUnlocked()) {
            throw new Error(`Stance "${stance_id}" is not yet unlocked!`);
        }

    } else {
        selected_stance = stances[stance_id];
        update_displayed_stance(selected_stance);
    }
    
    current_stance = stances[stance_id];

    character.updateStatsAndDisplay();
    if(current_combat && !current_combat.is_special_combat) {
        current_combat.resetCombatLoops(true); //param will be used to award 'Persistence' xp only when change was due to low stamina and not to a player click
        update_displayed_fighters_stats();
    }
}

/**
 * @description handle faving/unfaving of stances
 * @param {String} stance_id 
 */
function fav_stance(stance_id) {
    if(faved_stances[stance_id]) {
        delete faved_stances[stance_id];
    } else if(stances[stance_id].isUnlocked()){
        faved_stances[stance_id] = true;
    } else {
        console.warn(`Tried to fav a stance '${stance_id}' despite it not being unlocked!`);
    }
    update_displayed_faved_stances();
}

/**
 * @description sets attack cooldowns and new enemies, either from provided list or from current location, called whenever a new enemy group starts
 * @param {List<Enemy>} enemies 
 */
function set_new_combat({enemies} = {}) {

    if(current_combat) {
        end_combat();
    }

    if(!current_location.get_next_enemies){
        return;
    }

    enemies ||= current_location.get_next_enemies();

    current_combat = new Combat({attackers: [character], defenders: enemies});

    current_combat.start();
}

function start_combat() {
    if(current_combat == null) {
        set_new_combat();
    }
}

function finish_combat_round(was_special_combat) {
    current_location.enemy_groups_killed += 1;
    if(current_location.enemy_groups_killed > 0 && current_location.enemy_groups_killed % current_location.enemy_count == 0) {
        get_location_rewards(current_location);

        if(!was_special_combat) {
            do_quest_event({
                quest_event_type: "clear",
                quest_event_target: current_location.id,
                quest_event_count: 1,
            });
        }
    }
    update_location_kill_count(current_location);
    set_new_combat();
}

/**
 * sets enemy to dead, disabled their attack, checks if that was the last enemy in group
 * @param {Enemy} enemy 
 * @return {Boolean} if that was the last of an enemy group
 */
function kill_target({target_index, fighter_index, is_target_an_attacker, do_quest_events = true, is_special_combat}) {
    //target is the one getting killed, fighter is the one attacking the target
    const target = is_target_an_attacker ? current_combat.attackers[target_index] : current_combat.defenders[target_index];
    const fighter = is_target_an_attacker ? current_combat.defenders[fighter_index] : current_combat.attackers[fighter_index];

    if(target.tags.main_character) {
        console.error("Main character was designed as a target of kill_target()!");

    }
    
    target.is_alive = false;
    update_displayed_health_of_fighter({fighter_index: target_index, is_attacker: is_target_an_attacker});

    if(target.add_to_bestiary && !is_target_an_attacker && !is_special_combat) {
        if(enemy_killcount[target.name]) {
            enemy_killcount[target.name] += 1;
            update_bestiary_entry_killcount(target.name);
        } else {
            enemy_killcount[target.name] = 1;
            create_new_bestiary_entry(target.name);
        }
    }

    if(fighter.tags.main_character && do_quest_events && !is_special_combat) {
        do_quest_event({
            quest_event_type: "kill",
            quest_event_target: target.id,
            quest_event_count: 1,
        });

        Object.keys(target.tags || {}).forEach(tag => {
            do_quest_event({
                quest_event_type: "kill_any",
                quest_event_target: tag,
                quest_event_count: 1,
            });
        })
    }
}

function kill_player({is_combat = true}) {
    if(is_combat) {
        game_stats.total_deaths++;
        log_message("%HeroName% has lost consciousness", "hero_defeat");

        update_displayed_health();
        if(game_options.auto_return_to_bed && last_location_with_bed) {
            change_location({location_id: last_location_with_bed});
            start_sleeping();
        } else {
            change_location({location_id: current_location.parent_location.id});
        }
    }

    add_active_effect("Recovering", 2);
}

function use_stamina({stamina_to_use = 1, skip_persistence_xp_for_stance_change = false}) {

    //todo: move to hero?
    
    full_stats.stamina -= stamina_to_use/(full_stats.stamina_efficiency || 1);

    if(full_stats.stamina < 0)  {
        full_stats.stamina = 0;
    }

    if(full_stats.stamina < 1) {

        //double the gain if hp under 20%
        if(full_stats.health/full_stats.max_health < 0.2) {
            stamina_to_use *= 2;
        }
        for(let i = 0; i < cold_status_effects.length; i++) {
            if(active_effects[cold_status_effects[i]]) {
                stamina_to_use *= (1.19**i); //~x2 at i==4
            }
        }

        if(!skip_persistence_xp_for_stance_change) {
            add_xp_to_skill({skill: skills["Persistence"], xp_to_add: stamina_to_use});
        }
        update_displayed_stats();
    }

    update_displayed_stamina();
}

/**
 * adds xp to skills, handles their levelups and tooltips
 * @param skill - skill object 
 * @param {Number} xp_to_add 
 * @param {Boolean} should_info 
 * @returns {Boolean}
 */
function add_xp_to_skill({skill, xp_to_add = 1, should_info = true, use_bonus = true, add_to_parent = true, cap_gained_xp = true, is_from_loading = false, do_quest_events = true})
{
    if(!skill.canGainXP(get_context())) {
        return;
    }

    let {leveled, prev_name, new_name, was_hidden, message, unlocks} = character.addXPToSkill({skill, xp_to_add, should_info, use_bonus, add_to_parent, cap_gained_xp, is_from_loading, do_quest_events});

    const is_visible = skill.visibility_treshold <= skill.getTotalXP();

    if(was_hidden && is_visible) {
        //skill only now became visible, so it needs to be added to display
        create_new_skill_bar(skill);
        update_displayed_skill_bar(skill, false);
        
        if(typeof should_info === "undefined" || should_info) {
            log_message(`Unlocked new skill: ${skill.getName()}`, "skill_raised");
        }
    } 
    
    if(is_visible) {
        if(prev_name !== new_name) { //skill name has changed; this may trigger on levelup OR on becoming visible
            if(which_skills_affect_skill[skill.skill_id]) {
                for(let i = 0; i < which_skills_affect_skill[skill.skill_id].length; i++) {
                    update_displayed_skill_bar(skills[which_skills_affect_skill[skill.skill_id][i]], false);
                }
            }

            Object.keys(booklist_entry_divs).forEach(book_id => {
                //update anthology entry
                const bonuses = book_stats[book_id]?.bonuses?.xp_multipliers || {};
                if(bonuses[skill.skill_id]) {
                    update_booklist_entry(book_id, true);
                }
            });
            Object.keys(character.getItems()).forEach(inv_key => {
                //update equippable/useable/book item
                const item = getItemFromKey(inv_key);
                if(item.tags.usable) {
                    const effects = item.effects;
                    for(let i = 0; i < effects.length; i++) {
                        if(effect_templates[effects[i].effect].effects?.bonus_skill_levels?.[skill.skill_id]) {
                            update_displayed_character_inventory({item_key: inv_key});
                            return;
                        }
                    }
                } else if(item.tags.book) {
                    const bonuses = book_stats[item.id]?.bonuses?.xp_multipliers || {};
                    if(bonuses[skill.skill_id]) {
                        update_displayed_character_inventory({item_key: inv_key});
                    }
                } else if(item.tags.equippable) {
                    const bonuses = item.getBonusSkillLevels();
                    if(bonuses[skill.skill_id]) {
                        update_displayed_character_inventory({item_key: inv_key});
                    }
                }
            });
            Object.keys(character.getEquipment()).forEach(eq_slot => {
                //update equipped item
                if(!character.getEquipment()[eq_slot]) {
                    return;
                }
                const bonuses = character.getEquipment()[eq_slot].getBonusSkillLevels(); {
                    if(bonuses[skill.skill_id]) {
                        update_displayed_equipment();
                        update_displayed_character_inventory({equip_slot: eq_slot});
                    }
                }
            });
        }

        if(typeof message !== "undefined"){ 
        //not undefined => levelup happened and levelup message was returned
            leveled = true;

            update_displayed_skill_bar(skill, true);

            if(typeof should_info === "undefined" || should_info)
            {
                character.updateStatsAndDisplay();
            }

            if(typeof skill.get_effect_description !== "undefined")
            {
                update_displayed_skill_description(skill);
            }

            if(skill.is_parent) {
                update_all_displayed_skills_xp_gain();
            } else {
                update_displayed_skill_xp_gain(skill);
            }

            //no point doing any checks for optimization
            update_displayed_stamina_efficiency();
            
            process_rewards({source_name: skill.skill_id, source_type: "skill", rewards: unlocks, inform_overall: should_info});
            
            if(typeof should_info === "undefined" || should_info){
                log_message(message, "skill_raised");
            }

            if(prev_name !== new_name) { //skill name has changed
                //display of skill name in other places (like tooltips of other skills) is handled slightly earlier
                if(!was_hidden && (typeof should_info === "undefined" || should_info)) {
                    log_message(`Skill ${prev_name} upgraded to ${new_name}`, "skill_raised");
                }

                if(current_location?.connected_locations && !current_activity) {
                    Object.keys(current_location.activities).forEach(activity_key => {
                        if(activities[current_location.activities[activity_key].activity_name].base_skills_names.includes(skill.skill_id)) {
                            update_gathering_tooltip(current_location.activities[activity_key]);
                        }
                    });
                }

                update_displayed_effects();
                //a bit lazy, but there shouldn't ever be enough to have any performance impact
            }

            if(speed_modifiers_from_skills[skill.skill_id] && !is_from_loading) {
                //check if skill affects any travel times, update pathing if so
                pathfinder = new Pathfinder();
                pathfinder.fill_connections(locations);
                travel_times = {};
                travel_times[current_location.id] = pathfinder.find_shortest_paths(current_location.id);
                //shouldn't need any display updates
            }

            if(tags_for_droprate_modifier_skills[skill.skill_id]) { 
                //this skill affects some droprates, so bestiary update is required
                
                //go through enemy types that were killed, check if relevant tag is present, update related display if so
                Object.keys(enemy_killcount).forEach(enemy_id => {
                    if(enemy_templates[enemy_id].tags[tags_for_droprate_modifier_skills[skill.skill_id]]) {
                        //update_bestiary_entry(enemy_id);
                        update_bestiary_entry_tooltip(enemy_id);
                    }
                });
            }

            if(do_quest_events) {
                questManager.catchQuestEvent({
                    quest_event_type: "reach_skill",
                    quest_event_target: skill.skill_id,
                    quest_event_count: skill.getCurrentLvl(),
                });
            }
        } else {
            update_displayed_skill_bar(skill, false);
        }
    } else {
        //
    }

    return leveled;
}

/**
 * adds xp to character, handles levelups
 * @param {Number} xp_to_add 
 * @param {Boolean} should_info 
 */
function add_xp_to_character(xp_to_add, should_info = true, use_bonus) {
    const level_up = character.addXP({xp_to_add, use_bonus});
    
    if(level_up) {
        if(should_info) {
            log_message(level_up, "level_up");
        }
        
        full_stats.health = full_stats.max_health; //free healing on level up, because it's a nice thing to have
        character.updateStatsAndDisplay();
    }

    update_displayed_character_xp(level_up);
}

/**
 * @param {Location} location game Location object
 * @description handles all the rewards for clearing location (both first and subsequent clears), adding xp and unlocking stuff
 */
function get_location_rewards(location) {

    let should_return = false;

    if(location.enemy_groups_killed == location.enemy_count || location.is_challenge) { //first clear

        if(location.is_challenge) {
            lock_location({location, challenge_self_lock: true});
        }
        should_return = true;
        
        if(location.first_reward) {
            process_rewards({rewards: location.first_reward, source_type: "location", source_name: location.name, is_first_clear: true, source_id: location.id});
        }
    } else if(location.repeatable_reward.xp && typeof location.repeatable_reward.xp === "number") {
        current_xp.recent = location.repeatable_reward.xp;
        current_xp.total += location.repeatable_reward.xp;
        current_xp.count++;
        
        process_rewards({rewards: {xp: location.repeatable_reward.xp}, source_type: "location", source_name: location.name, is_first_clear: false, source_id: location.id});
    }

    if(location.rewards_with_clear_requirement) {
        for(let i = 0; i < location.rewards_with_clear_requirement.length; i++) {
            if(location.enemy_groups_killed == location.enemy_count * location.rewards_with_clear_requirement[i].required_clear_count)
            {
                //only once, on N-th clear
                process_rewards({rewards: location.rewards_with_clear_requirement[i], source_type: "location", source_name: location.name, is_first_clear: false, source_id: location.id});
            }
        }
    }

    //calls in first clear give xp, this call omits xp to avoid repeating it
    //repeatable rewards are indeed intended to be called on first clear as well (with the exception of xp, duh)
    process_rewards({rewards: {...location.repeatable_reward, xp: null}, source_type: "location", source_name: location.name, is_first_clear: false, source_id: location.id});

    if(location.otherUnlocks) {
        location.otherUnlocks();
    }

    //return if need be; additional check in case it was already performed by rewards
    if(should_return && current_location?.tags.combat_zone) {
        change_location({location_id: current_location.parent_location.id}); //go back to parent location, only on first clear
    }
}

/**
 * Performs logging of provided loot
 * @param {*} param0 
 */
function process_current_loot({loot_list, is_combat, is_summary}) {
    current_loot.recent = {};

    loot_list.forEach(loot_list_entry => {
        const key = loot_list_entry.item_id || loot_list_entry.item_key;

        current_loot.recent[key] = {item_id: loot_list_entry.item_id, item_key: loot_list_entry.item_key, item_count: loot_list_entry.count};
        
        if(!current_loot.total[key] && loot_list_entry.count) {
            current_loot.total[key] = {item_id: loot_list_entry.item_id, item_key: loot_list_entry.item_key, item_count: loot_list_entry.count};
        } else {
            current_loot.total[key].item_count += loot_list_entry.count;
        }
    });
    
    log_loot({loot_list: current_loot, is_combat, is_dynamic: game_options.do_dynamic_loot_message, is_a_summary: is_summary && !game_options.do_dynamic_loot_message});
}

function clear_loot_information() {
    //called whenever changing a location or stopping an activity
    current_loot.recent = {};
    current_loot.total = {};
    current_xp.recent = 0;
    current_xp.total = 0;
    current_xp.count = 0;
    unassign_dynamic_messages();
}

/**
 * 
 * @param location game location object 
 * @returns whether it was actually unlocked (false meaning it was already available before)
 */
function unlock_location({location, skip_message}) {
    let was_unlocked = false;
    if(!location.isUnlocked()){
        location.setUnlocked();
        was_unlocked = true;
        if(!skip_message) {
            const message = location.unlock_text || `Unlocked location "${location.name}"`;
            log_message(message, "location_unlocked");
        }

        //reloads the current location just in case it needs the new unlock to be added to current display
        //current action check most probably unnecessary
        if(current_location && !current_dialogue_source.id && !current_game_action) {
            change_location({location_id: current_location.id, skip_travel_time: true});
        }
    }

    if(location.housing?.isUnlocked()) {
        unlocked_beds[location.id] = true;
    }

    return was_unlocked;
}

/**
 * 
 * @param {*} param0 
 * @returns whether it was actually locked (false meaning it was already locked before)
 */
function lock_location({location, challenge_self_lock = false}) {
    let was_locked = false;
    if(favourite_locations[location.id]) {
        delete favourite_locations[location.id];
        if(!challenge_self_lock) {
            remove_fast_travel_choice({location_id: location.id});
        }
    }

    if(!location.isLocked()) {
        was_locked = true;
        location.setLocked();
    }
    if(last_combat_location === location.id) {
        last_combat_location = null;
    }

    return was_locked;
}

function add_location_to_favourites({location_id}) {
    if(favourite_locations[location_id]) {
        console.warn(`Tried to favourite location "${locations[location_id].name}" despite it already being in favourites`);
        return;
    }

    favourite_locations[location_id] = true;
    update_location_icon();
}

function remove_location_from_favourites({location_id, update_choices = true}) {
    if(!favourite_locations[location_id]) {
        console.warn(`Tried to unfavourite location "${locations[location_id].name}" despite it not being in favourites`);
        return;
    }

    delete favourite_locations[location_id];
    update_location_icon();
    if(update_choices) {
        remove_fast_travel_choice({location_id});
    }
}

function end_combat() {
    if(current_combat) {
        current_combat.end();
        current_combat = null;
    }
}

function use_recipe(target, ammount_wanted_to_craft = 1) {

    const category = target.parentNode.parentNode.dataset.crafting_category;
    const subcategory = target.parentNode.parentNode.dataset.crafting_subcategory;
    const recipe_id = target.parentNode.dataset.recipe_id;
    const station_tier = current_location.crafting.tiers[category];

    if(!category || !subcategory || !recipe_id) {
        //shouldn't be possible to reach this
        throw new Error(`Tried to use a recipe but either category, subcategory, or recipe id was not passed: ${category} - ${subcategory} - ${recipe_id}`);
    } else if(!recipes[category][subcategory][recipe_id]) {
        //shouldn't be possible to reach this
        throw new Error(`Tried to use a recipe that doesn't exist: ${category} -> ${subcategory} -> ${recipe_id}`);
    } else {
        const selected_recipe = recipes[category][subcategory][recipe_id];
        const recipe_div = document.querySelector(`[data-crafting_category="${category}"][data-crafting_subcategory="${subcategory}"] [data-recipe_id="${recipe_id}"]`);
        let leveled = false;
        let xp_to_add;
        if(subcategory === "items") {
            const { available_ammount, materials } = selected_recipe.get_availability();    //TODO check, using new method
            let ammount_that_can_be_crafted = Math.min(ammount_wanted_to_craft, available_ammount);

            let attempted_crafting_ammount = ammount_that_can_be_crafted; //ammount that will be attempted (e.g. 100)
            let successful_crafting_ammount; //ammount that will succeed (e.g. 100 * 75.6% success = 75.6 -> 75 + 60% for another 1)
            //all 3 are 'crafting actions', not result counts

            if(ammount_that_can_be_crafted > 0) { 
                const success_chance = selected_recipe.get_success_chance(station_tier);
                let {result_id, count} = selected_recipe.getResult();

                const scale_results = selected_recipe.scale_results && count > 1;

                const recipe_skill = skills[selected_recipe.recipe_skill];

                const needed_xp = (recipe_skill.getTotalXPToNextLvl() - recipe_skill.getTotalXP()) || Infinity;
                //const xp_per_craft = get_recipe_xp_value({category, subcategory, recipe_id});
                const xp_per_craft = Math.min(recipe_skill.getXPToNextLvl()*config.crafting_skill_xp_gains_cap, get_recipe_xp_value({category, subcategory, recipe_id})*character.getSkillXPGain(recipe_skill.skill_id));
                const estimated_xp_per_craft = xp_per_craft * success_chance;
                const needed_crafts = Math.ceil(needed_xp/estimated_xp_per_craft);
                
                attempted_crafting_ammount = Math.min(needed_crafts, ammount_that_can_be_crafted);
                successful_crafting_ammount = Math.floor(attempted_crafting_ammount*success_chance);
                
                //chance to get 1 more if it was not an integer
                const variable_craft = Math.random()<(attempted_crafting_ammount*success_chance - successful_crafting_ammount)?1:0;
                successful_crafting_ammount += variable_craft;
                
                //const current_gained_xp = (attempted_crafting_ammount-1)*estimated_xp_per_craft + (variable_craft?xp_per_craft:(xp_per_craft/4));
                const current_gained_xp = (successful_crafting_ammount + (attempted_crafting_ammount-successful_crafting_ammount)/4)*xp_per_craft;
                let success = 0;
                let fail = 0;
                
                if(attempted_crafting_ammount < ammount_that_can_be_crafted && current_gained_xp < needed_xp) {
                    //if more can be crafted and failed to get enough for a levelup, try to make up to 3 more (since it's 1/4th per fail and there's already 1 fail)
                    for(let i = 0; i < 2 && attempted_crafting_ammount+success+fail < ammount_that_can_be_crafted; i++) {
                        
                        if(Math.random()<success_chance) {
                            success++;
                        } else {
                            fail++;
                        }
                        
                        if((current_gained_xp + xp_per_craft*(success+fail/4)) >= needed_xp) {
                            break;
                        }
                    }
                    attempted_crafting_ammount += success + fail;
                    successful_crafting_ammount += success;
                }

                xp_to_add = current_gained_xp + xp_per_craft*(success+fail/4);

                game_stats.total_crafting_attempts += attempted_crafting_ammount;
                game_stats.total_crafting_successes += successful_crafting_ammount;

                //remove used materials
                for (let i = 0; i < selected_recipe.materials.length; i++) {
                    let to_remove = selected_recipe.materials[i].count * attempted_crafting_ammount;

                    for (let j = 0; j < materials[i].items.length && to_remove > 0; j++) {
                        const removed = Math.min(materials[i].items[j].count, to_remove);
                        const key = materials[i].items[j].item.inventory_key;

                        character.removeFromInventory([{ item_key: key, item_count: removed }]);

                        to_remove -= removed;
                    }
                }

                const final_result_count =  count * successful_crafting_ammount; 
                //recipe is either full success or full fail

                const fuzzy_result = count * attempted_crafting_ammount * success_chance;
                const fuzzy_final_result_count = Math.floor(fuzzy_result) + (Math.random()<(fuzzy_result - Math.floor(fuzzy_result))?1:0);
                //recipe can be a partial success; ignores successful_crafting_ammount for crafting gains but still uses it for xp as of now
 
                const final_count = scale_results ? fuzzy_final_result_count : final_result_count;

                if(final_count) {
                    character.addToInventory([{item_key: item_templates[result_id].getInventoryKey(), count: final_count}]);
                    let msg = `Created ${item_templates[result_id].getName()}`;
                    if(attempted_crafting_ammount > 1 || scale_results) {
                        msg+=` [${final_count} out of ${count*attempted_crafting_ammount}]`;
                    } else {
                        msg+= ` x${final_count}`;
                    }
                    log_message(msg, "crafting");
                } else {
                    let msg = `Failed to create ${item_templates[result_id].getName()}`;
                    if(attempted_crafting_ammount > 1 || scale_results) {
                        msg+=` [0 out of ${count*attempted_crafting_ammount}]`;
                    } else {
                        msg+= ` x${count*attempted_crafting_ammount}`;
                    }
                    log_message(msg, "crafting");
                }

                leveled = add_xp_to_skill({skill: recipe_skill, xp_to_add: xp_to_add, cap_gained_xp: false, use_bonus: false});
                //no cap, as it was already capped; skip bonus as it was already added
                Object.keys(item_templates[result_id].tags).forEach(tag => {
                    const skill_id = crafting_tags_to_skills[tag];
                    if(skill_id) {
                        let leveled = add_xp_to_skill({skill: skills[skill_id], xp_to_add: xp_to_add/2, cap_gained_xp: true, use_bonus: false});
                        //cap, as it's assumed to not be a crafting skill; skip bonus as it was already added
                        if(leveled) {
                            character.addActiveEffectBonus(active_effects);
                            character.updateStatsAndDisplay();
                            Object.keys(character.getItems()).forEach(item_key => {
                                if(character.getItems()[item_key].item.tags.medicine) {
                                    //update display if medicine skill leveled up, as it would affect tooltips
                                    update_displayed_character_inventory({item_key});
                                }
                            });
                        }
                    }
                });
                
                if(attempted_crafting_ammount < ammount_that_can_be_crafted) {
                    use_recipe(target, ammount_that_can_be_crafted - attempted_crafting_ammount);
                }

                if(selected_recipe.locks_itself) {
                    selected_recipe.setFinished();
                    update_item_recipe_visibility();
                } else {
                    update_item_recipe_visibility();
                    update_item_recipe_tooltips();
                }

                if(selected_recipe.rewards) {
                    process_rewards({rewards: selected_recipe.rewards});
                    create_displayed_crafting_recipes();
                }
                
                if(leveled) {
                    //reload all recipe tooltips of matching category, except it's kinda pointless if reload happens anyway?
                }
            } else {
                console.warn(`Tried to use a recipe without having enough materials!`);
            }
            
        } else if(subcategory === "components" || selected_recipe.recipe_type === "component" || selected_recipe.recipe_type === "componentless" ) {
            //either component, clothing, or componentless
            //read the selected material, pass it as param

            const material_div = recipe_div.children[1].querySelector(".selected_material");
            if(!material_div) {
                return;
            } else {
                const material_1_key = material_div.dataset.item_key;
                const {id} = JSON.parse(material_1_key);
                const recipe_material = selected_recipe.materials.filter(x=> x.material_id===id)[0];

                if(recipe_material.count <= character.getItems()[material_1_key]?.count) {

                    const recipe_skill = skills[selected_recipe.recipe_skill];
                    let ammount_that_can_be_crafted = Math.min(ammount_wanted_to_craft, Math.floor(character.getItems()[material_1_key].count/recipe_material.count));
                    let needed_xp = recipe_skill.getTotalXPToNextLvl() - recipe_skill.getTotalXP();
                    let accumulated_xp = 0;
                    let crafted_items = {};
                    let crafted_count = 0;
                    const all_crafted = {};
                    const result = selected_recipe.getResult(character.getItems()[material_1_key].item, station_tier);

                    let quality;

                    for(let i = 0; i < ammount_that_can_be_crafted; i++) {
                        //loop for every item to be crafted, as they differ in quality and resultingly in xp too
                        const result_tier = result.component_tier ?? result.item_tier;
                        quality = selected_recipe.roll_quality(station_tier - result_tier);

                        crafted_items[quality] = (crafted_items[quality]+1 || 1);
                        all_crafted[quality] = (all_crafted[quality]+1 || 1);
                        crafted_count++;

                        accumulated_xp += Math.min(
                            recipe_skill.getXPToNextLvl()*config.crafting_skill_xp_gains_cap, 
                            get_recipe_xp_value({category, subcategory, recipe_id, material_count:recipe_material.count, result_tier: result_tier, rarity_multiplier: rarity_multipliers[getItemRarity(quality)]})* character.getSkillXPGain(recipe_skill.skill_id)
                        );
                        if(accumulated_xp  >= needed_xp) {
                            const qualities = Object.keys(crafted_items).map(x => Number(x)).sort((a,b)=>b-a);
                            const highest_qual = qualities[0];

                            if(crafted_count > 1) {
                                log_message(`Created ${result.getName()} x${crafted_count} [highest quality: ${highest_qual}% x${crafted_items[highest_qual]}] (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                            } else {
                                log_message(`Created ${result.getName()} [${highest_qual}% quality] x1 (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                            }

                            add_xp_to_skill({skill: recipe_skill, xp_to_add: accumulated_xp, cap_gained_xp: false, use_bonus: false});

                            crafted_items = {};
                            crafted_count = 0;
                            accumulated_xp = 0;
                            needed_xp = recipe_skill.getTotalXPToNextLvl() - recipe_skill.getTotalXP();
                        }
                    }
                    game_stats.total_crafting_attempts+=ammount_that_can_be_crafted;
                    game_stats.total_crafting_successes+=ammount_that_can_be_crafted;

                    if(crafted_count > 0) {
                        const qualities = Object.keys(crafted_items).map(x => Number(x)).sort((a,b)=>b-a);
                        const highest_qual = qualities[0];

                        if(crafted_count > 1) {
                            log_message(`Created ${result.getName()} x${crafted_count} [highest quality: ${highest_qual}% x${crafted_items[highest_qual]}] (+${Math.floor(accumulated_xp)} xp)`, "crafting");

                        } else {
                            log_message(`Created ${result.getName()} [${highest_qual}% quality] x1 (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                        }
                        add_xp_to_skill({skill: recipe_skill, xp_to_add: accumulated_xp, cap_gained_xp: false, use_bonus: false});
                    }

                    //grab key, modify it with proper quality value, add (together with count) to list for adding to inv
                    const result_key = result.getInventoryKey();
                    const parsed_key = JSON.parse(result_key);
                    const crafted_qualities = Object.keys(all_crafted).map(x => Number(x));
                    const to_add = [];
                    for(let i = 0; i < crafted_qualities.length; i++ ) {
                        const new_key = JSON.stringify({...parsed_key, quality: crafted_qualities[i]});
                        to_add.push({item_key: new_key, count: all_crafted[crafted_qualities[i]]});
                    }
                    character.addToInventory(to_add);

                    //remove used mats
                    character.removeFromInventory([{item_key: material_1_key, item_count: recipe_material.count*ammount_that_can_be_crafted}]);

                    //update display
                    material_div.classList.remove("selected_material");
                    if(character.getItems()[material_1_key]) { 
                        //if item is still present in inventory + if there's not enough of it = change recipe color
                        if(recipe_material.count > character.getItems()[material_1_key].count) { 
                            material_div.classList.add("recipe_unavailable");
                        }
                    } else {
                        material_div.remove();
                    }
                    
                    update_displayed_material_choice({category, subcategory, recipe_id, refreshing: true});
                    update_displayed_crafting_recipes();
                } else {
                    console.log("Tried to create an item without having necessary materials");
                }
            }
            
        } else if (subcategory === "equipment") {
            let ammount_that_can_be_crafted = ammount_wanted_to_craft;
            const comp = [];
            const component_keys = {};

            //read the selected components, pass them as params
            for (let i = 0; i < selected_recipe.components.length; i++) {
                const component_1_key = recipe_div.children[1].children[i].children[1].querySelector(".selected_component")?.dataset.item_key;
                if(!component_1_key) {
                    return;
                }
                if(!character.getItems()[component_1_key] || !character.getItems()[component_1_key].count) {
                    //a probably unnecessary check to see if they are actually in inventory
                    //no need to check how many there is as crafting always takes only 1
                    throw new Error(`Tried to create item with components that are not present in the inventory!`);
                }

                ammount_that_can_be_crafted = Math.min(ammount_that_can_be_crafted, character.getItems()[component_1_key].count);
                comp.push(character.getItems()[component_1_key]);
                component_keys[component_1_key] = true;
            }

            const recipe_skill = skills[selected_recipe.recipe_skill]; //should always be "Crafting" but who knows what changes in the future?
            let needed_xp = recipe_skill.getTotalXPToNextLvl() - recipe_skill.getTotalXP();
            let accumulated_xp = 0;
            let crafted_items = {};
            let crafted_count = 0;
            const all_crafted = {};
            const result = selected_recipe.getResult(comp, station_tier);

            let quality;

            const component_stats = get_component_stats(comp);

            const comp_quality_weighted = component_stats.weighted_quality;
            const comp_tier_max = component_stats.max_tier;

            for(let i = 0; i < ammount_that_can_be_crafted; i++) {
                quality = selected_recipe.roll_quality(comp_quality_weighted, station_tier-comp_tier_max);

                crafted_items[quality] = (crafted_items[quality]+1 || 1);
                all_crafted[quality] = (all_crafted[quality]+1 || 1);
                crafted_count++;

                accumulated_xp += Math.min(
                    recipe_skill.getXPToNextLvl(), 
                    get_recipe_xp_value({category, subcategory, recipe_id, selected_components: comp, rarity_multiplier: rarity_multipliers[getItemRarity(quality)]})*character.getSkillXPGain(recipe_skill.skill_id)
                );
                            
                if(accumulated_xp >= needed_xp) {
                    const qualities = Object.keys(crafted_items).map(x => Number(x)).sort((a,b)=>b-a);
                    const highest_qual = qualities[0];

                    if(crafted_count > 1) {
                        log_message(`Created ${result.getName()} x${crafted_count} [highest quality: ${highest_qual}% x${crafted_items[highest_qual]}] (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                    } else {
                        log_message(`Created ${result.getName()} [${highest_qual}% quality] x1 (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                    }

                    add_xp_to_skill({skill: recipe_skill, xp_to_add: accumulated_xp, use_bonus: false, cap_gained_xp: false});

                    crafted_items = {};
                    crafted_count = 0;
                    accumulated_xp = 0;
                    needed_xp = recipe_skill.getTotalXPToNextLvl() - recipe_skill.getTotalXP();
                }
            }

            game_stats.total_crafting_attempts+=ammount_that_can_be_crafted;
            game_stats.total_crafting_successes+=ammount_that_can_be_crafted;

            if(crafted_count > 0) {
                const qualities = Object.keys(crafted_items).map(x => Number(x)).sort((a,b)=>b-a);
                const highest_qual = qualities[0];

                if(crafted_count > 1) {
                    log_message(`Created ${result.getName()} x${crafted_count} [highest quality: ${highest_qual}% x${crafted_items[highest_qual]}] (+${Math.floor(accumulated_xp)} xp)`, "crafting");

                } else {
                    log_message(`Created ${result.getName()} [${highest_qual}% quality] x1 (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                }
                add_xp_to_skill({skill: recipe_skill, xp_to_add: accumulated_xp, use_bonus: false, cap_gained_xp: false});
            }

            //grab key, modify it with proper quality value, add (together with count) to list for adding to inv
            const result_key = result.getInventoryKey();
            const parsed_key = JSON.parse(result_key);
            const crafted_qualities = Object.keys(all_crafted).map(x => Number(x));
            const to_add = [];
            for(let i = 0; i < crafted_qualities.length; i++ ) {
                const new_key = JSON.stringify({...parsed_key, quality: crafted_qualities[i]});
                to_add.push({item_key: new_key, count: all_crafted[crafted_qualities[i]]});
            }
            character.addToInventory(to_add);

            //remove used mats
            for (let i in comp) {
                character.removeFromInventory([{ item_key: comp[i].item.getInventoryKey(), item_count: ammount_that_can_be_crafted }]);
            }

            update_displayed_component_choice({ category, subcategory, recipe_id, component_keys });
        }  
    }
}

function add_to_content_stack({content_type, data, what_to_remove = content_stack_removal_options.TOP}) {
    content_stack.push({content_type, data, what_to_remove});

    switch_action_box_content();
}

function remove_from_content_stack() {
    const content = content_stack.pop();
    const what_to_remove = content.what_to_remove || content_stack_removal_options.TOP;

    if(what_to_remove === content_stack_removal_options.TOP) {
        //nothing - already done
    } else if(what_to_remove === content_stack_removal_options.ALL) {
        //clear it completely, which will default to location display
        while(content_stack[0]) {
            content_stack.pop();
        }
    } else {
        throw new Error(`No such content stack removal option as "${what_to_remove}"`);
    }

    switch_action_box_content();
}

function pass_data_down_the_content_stack({data}) {
    if(content_stack.length > 1) {
        content_stack[content_stack.length - 2].data.special = data;
    }
}

/**
 * 
 * @param {Object} data 
 * @param {String} data.content_type for overwrite
 * @param {String} data.text for overwrite
 * @param {Boolean} data.drop_text ignores text param, drop text property from stack entry
 */
function edit_content_stack_top({content_type, text, drop_text}) {

    content_stack[content_stack.length-1].content_type = content_type;
    content_stack[content_stack.length-1].data.text = text;
    if(drop_text) {
        delete content_stack[content_stack.length-1].data.text;
    }
}

function switch_action_box_content() {
    //cancel everything when switching
    if(current_dialogue_source) {
        current_dialogue_source = {};
    } else if(current_activity) {
        current_activity = null;
        end_activity_animation();
    } else if(current_game_action) {
        current_game_action = null;
        end_activity_animation();
        stop_game_action_interval();
    }

    if(content_stack.length) {
        let {content_type, data} = content_stack[content_stack.length - 1];

        if(content_type.startsWith("dialogue")) {
            if(data.npc_id) {
                current_dialogue_source.id = data.npc_id;
                current_dialogue_source.type = "npc";
            } else if(data.interactable_id) {
                current_dialogue_source.id = data.interactable_id;
                current_dialogue_source.type = "interactable";
            }
        
        }
        if(content_type === "dialogue") {

            //nothing?
        } else if(content_type === "dialogue_branch" || content_type === "dialogue_answer") {
            //need to handle those two?
        } else if(content_type === "action") {
            //everything else is handled in action code
            if(data.npc_id) {
                current_dialogue_source.id = data.npc_id;
                current_dialogue_source.type = "npc";
            } else if(data.interactable_id) {
                current_dialogue_source.id = data.interactable_id;
                current_dialogue_source.type = "interactable";
            }
            current_game_action = data.action_key;
        } else if(content_type === "activity") {
            current_activity = data.activity;
            //no need to do much as nothing should be stackable on top of it
        } else {
            throw new Error(`Error on switching action box content: no such content type as "${content_type}"`);
        }

        if(content_type) {
            //something -> pass it forward
            fill_action_box({content_type, data});
        } else {
            //nothing -> shouldn't be possible
        }
        
    } else {
        //stack is empty, just display the current location

        change_location({location_id: current_location.id, skip_travel_time: true});
    }
}

function character_equip_item(item_key) {
    character.equipItemFromInventory(item_key);
    if(current_combat) {
        current_combat.resetCombatLoops(true);
        update_displayed_fighters_stats();
    } else if(current_location.tags.safe_zone) {
        //update resource gathering tooltips in case there's a skill lvl bonus change
        //done on any change as of now, but could be slightly optimized
        Object.keys(current_location.activities).forEach(activity_key => {
            if(current_location.activities[activity_key].gained_resources) {
                update_gathering_tooltip(current_location.activities[activity_key]);
            }
        });
    }
}

function character_unequip_item(item_slot) {
    character.unequipItem(item_slot);
    if(current_combat) {
        current_combat.resetCombatLoops(true);
        update_displayed_fighters_stats();
    }
}

function use_item(item_key) { 
    const {id} = JSON.parse(item_key);
    const item_effects = item_templates[id].effects;
    let used = false;
    for(let i = 0; i < item_effects.length; i++) {
        used = add_active_effect(item_effects[i].effect,item_effects[i].duration, true) || used;
        /*
        const duration = item_templates[id].effects[i].duration;
        if(!active_effects[item_effects[i].effect] || active_effects[item_effects[i].effect].duration < duration) {

            active_effects[item_effects[i].effect] = new ActiveEffect({...effect_templates[item_effects[i].effect], duration});
            used = true;
        }
        */
    }
    
    if(used) {
        update_displayed_effects();
        character.addActiveEffectBonus(active_effects);
        character.updateStatsAndDisplay();

        const recovered = [];
        Object.keys(item_templates[id].recovery_chances).forEach(recoverable => {
            const chance = item_templates[id].recovery_chances[recoverable];
            if(chance > Math.random()) {
                recovered.push({item_id: recoverable});
            }
        });
        character.addToInventory(recovered);

        //update consuming-related skills if relevant tags are present
        Object.keys(skill_consumable_tags).forEach(skill_id => {
            if(item_templates[id].tags[skill_consumable_tags[skill_id]]) {
                let leveled = add_xp_to_skill({skill: skills[skill_id], xp_to_add: (item_templates[id].value/10)**.6667});
                //if levelup, update all related tooltips
                if(leveled) {
                    character.addActiveEffectBonus(active_effects);
                    character.updateStatsAndDisplay();
                    Object.keys(character.getItems()).forEach(item_key => {
                        if(character.getItems()[item_key].item.tags[skill_consumable_tags[skill_id]]) {
                            update_displayed_character_inventory({item_key});
                        }
                    });
                }
            }
        });

        character.removeFromInventory([{item_key}]);
    }
}

function add_consumable_to_favourites(item_id) {
    if(!item_templates[item_id]) {
        throw new Error(`Tried to add "${item_id}" to auto consume, but no such item exists.`);
    } else if(!item_templates[item_id].tags.usable) {
        throw new Error(`Tried to add "${item_id}" to auto consume, but it's not a consumable.`);
    }
    favourite_consumables[item_id] = true;
    //update autouse button display? currently done in .html
}

function remove_consumable_from_favourites(item_id) {
    if(!favourite_consumables[item_id]) {
        throw new Error(`Tried to remove "${item_id}" from auto consume, but it's not there.`);
    }
    delete favourite_consumables[item_id];
    if(character.getItems()[item_templates[item_id].getInventoryKey()]) {
        //update autouse button display? currently done in .html
    }
}

function change_consumable_favourite_status(item_id) {
    if(!item_templates[item_id]) {
        throw new Error(`Tried to change "${item_id}" auto consum status, but no such item exists.`);
    } else if(!item_templates[item_id].tags.usable) {
        throw new Error(`Tried to change "${item_id}" auto consume status, but it's not a consumable.`);
    }

    if(favourite_consumables[item_id]) {
        remove_consumable_from_favourites(item_id);
    } else {
        add_consumable_to_favourites(item_id);
    }

    if(character.getItems()[item_templates[item_id].getInventoryKey()]) {
        //update autouse button display? currently done in .html
    }
}

function add_item_to_favourites(item_key) {
    favourite_items[item_key] = true;
}

function remove_item_from_favourites(item_key) {
    delete favourite_items[item_key];
}

function change_item_favourite_status(target, item_key) {
    if(item_key in favourite_items) {
        remove_item_from_favourites(item_key);
        update_fav_display(target, false);
    } else {
        add_item_to_favourites(item_key);
        update_fav_display(target, true);
    }

    if(character.getItems()[item_key]) {
        //it's in inventory, update display in inventory
        update_displayed_character_inventory({item_key});
    } 


    const equip_slot = getItemFromKey(item_key).equip_slot;
    if(equip_slot && character.getEquipment()[equip_slot]?.getInventoryKey() === item_key) {
        //it's in equips, update equipment part of inventory display
        update_displayed_character_inventory({equip_slot});
    }
}

/**
 * 
 * @param {String} effect_key 
 * @param {Number} duration 
 * @param {Boolean} was_xp_added whether this code should skip xp gain for relevant skill (if such exists) 
 * @returns {Boolean} whether effect was in fact applied (it wasn't active, it had shorter duration, or a weaker was active)
 */
function add_active_effect(effect_key, duration = 1, skip_xp){
    if(!effect_templates[effect_key]) {
        throw new Error(`No such active effect available as "${effect_key}"`);
    }
    let do_not_apply_because_stronger_is_active = false; //readable names are good, right?
    const was_already_active = active_effects[effect_key];
    const old_duration = active_effects[effect_key]?.duration ?? 0;

    if(!was_already_active) {
        Object.keys(active_effects).forEach(effect => {
            if(do_not_apply_because_stronger_is_active) {
                return;
            }
            Object.keys(effect_templates[effect].group_tags).forEach(group_tag => {
                if(do_not_apply_because_stronger_is_active) {
                    return;
                }
                if(group_tag in effect_templates[effect_key].group_tags) {
                    if(effect_templates[effect].group_tags[group_tag] > effect_templates[effect_key].group_tags[group_tag]) {
                        //stronger effect is active, skip
                        do_not_apply_because_stronger_is_active = true; 
                    } else {
                        //existing effect is weaker, aply the effect normally, remove the weaker
                        delete active_effects[effect];
                    }
                }
            });
        });

        if(do_not_apply_because_stronger_is_active) {
            //shouldn't need any recalculations or display updates as nothing was changed
            return;
        }
    } else {
        delete active_effects[effect_key];
    }
    active_effects[effect_key] = new ActiveEffect({...effect_templates[effect_key], duration});
    update_displayed_effects();
    
    if(!was_already_active) {
        character.addActiveEffectBonus(active_effects);
        character.updateStatsAndDisplay();
    }

    //no need to check for whether effect was activated, code won't reach this point if it wasn't
    if(!skip_xp) {
        //update consuming-related skills if relevant tags are present
        Object.keys(skill_consumable_tags).forEach(skill_id => {
            if(effect_templates[effect_key].tags[skill_consumable_tags[skill_id]]) {
                let leveled = add_xp_to_skill({skill: skills[skill_id], xp_to_add: (effect_templates[effect_key].base_xp_value * active_effects[effect_key].duration **.3333)});
                //if levelup, update all related tooltips
                if(leveled) {
                    character.addActiveEffectBonus(active_effects);
                    character.updateStatsAndDisplay();
                    Object.keys(character.getItems()).forEach(item_key => {
                        if(character.getItems()[item_key].item.tags[skill_consumable_tags[skill_id]]) {
                            update_displayed_character_inventory({item_key});
                        }
                    });
                }
            }
        });
    }

    return old_duration < active_effects[effect_key].duration;
}

//TODO - wip
function add_active_effect_to_enemy(target, effect_key, duration = 1, skip_xp){
    if(!effect_templates[effect_key]) {
        throw new Error(`No such active effect available as "${effect_key}"`);
    }

    let active_effects = target.active_effects;

    let do_not_apply_because_stronger_is_active = false; //readable names are good, right?
    const was_already_active = active_effects[effect_key];
    const old_duration = active_effects[effect_key]?.duration ?? 0;

    if(!was_already_active) {
        Object.keys(active_effects).forEach(effect => {
            if(do_not_apply_because_stronger_is_active) {
                return;
            }
            Object.keys(effect_templates[effect].group_tags).forEach(group_tag => {
                if(do_not_apply_because_stronger_is_active) {
                    return;
                }
                if(group_tag in effect_templates[effect_key].group_tags) {
                    if(effect_templates[effect].group_tags[group_tag] > effect_templates[effect_key].group_tags[group_tag]) {
                        //stronger effect is active, skip
                        do_not_apply_because_stronger_is_active = true; 
                    } else {
                        //existing effect is weaker, aply the effect normally, remove the weaker
                        delete active_effects[effect];
                    }
                }
            });
        });

        if(do_not_apply_because_stronger_is_active) {
            //shouldn't need any recalculations or display updates as nothing was changed
            return;
        }
    } else {
        delete active_effects[effect_key];
    }
    active_effects[effect_key] = new ActiveEffect({...effect_templates[effect_key], duration});
    update_displayed_effects();
    
    if(!was_already_active) {
        target.addActiveEffectBonus(active_effects);
        target.updateStatsAndDisplay();
    }

    //no need to check for whether effect was activated, code won't reach this point if it wasn't

    return old_duration < active_effects[effect_key].duration;
}



function add_xp_to_activity_skills() {
    if(current_activity.gained_skills) {
        const gained_skills = current_activity.gained_skills;
        Object.keys(gained_skills).forEach(skill_key => {
            add_xp_to_skill({skill: skills[skill_key], xp_to_add: gained_skills[skill_key]});
        });
    } else {
        const skill_names = activities[current_activity.activity_name].base_skills_names;
        for (let i = 0; i < skill_names?.length; i++) {
            add_xp_to_skill({skill: skills[skill_names[i]], xp_to_add: current_activity.skill_xp_per_tick[i]});
        }
    }
}

function add_all_achievement_bonuses() {
    Object.keys(achievements).forEach(id => {
        if(achievements[id].isFinished()) {
            character.addAchievementBonus(achievements[id].bonuses);
        }
    });
}

/**
 * Handles preliminary management of quest events, simplifying work by automatically providing all the additional data
 * @param {Object} quest_event_data 
 */
function do_quest_event({quest_event_type, quest_event_target, quest_event_count}) {

    questManager.catchQuestEvent({
        quest_event_type,
        quest_event_target,
        quest_event_count,
        additional_quest_tags: {
            location: current_location?.id || "",
            season: current_game_time.getSeason() || "",
            //just whatever might be possibly needed, to be updated as things expand
        }
    })
}

/**
 * 
 */
function give_export_reward() {
    add_active_effect("Spark of Inspiration", 1800);
    log_message("Gained a Spark of Inspiration!", "export_reward");
}

function get_date() {
    const date = new Date();
    const year = date.getFullYear();
    const month_num = date.getMonth()+1;
    const month = month_num > 9 ? month_num.toString() : "0" + month_num.toString();
    const day = date.getDate() > 9 ? date.getDate().toString() : "0" + date.getDate().toString();
    const hour = date.getHours() > 9 ? date.getHours().toString() : "0" + date.getHours().toString();
    const minute = date.getMinutes() > 9 ? date.getMinutes().toString() : "0" + date.getMinutes().toString();
    const second = date.getSeconds() > 9 ? date.getSeconds().toString() : "0" + date.getSeconds().toString();
    return `${year}-${month}-${day} ${hour}_${minute}_${second}`;
}

function process_hovered_notificationable(event) {
    let target = event.target;
    if("notificationable_tab" in target.dataset || target.querySelector("[data-notificationable_tab]")) {
        return;
    }

    while(!("notificationable_tab" in target.dataset) && !("notification_source" in target.dataset)) {
        target = target.parentElement;
    }

    if("notificationable_tab" in target.dataset || target.querySelector("[data-notificationable_tab]")) {
        return;
    }

    const source = notification_sources.get(target);
    if(!source) {
        console.warn('Failed to get source for element with notification!');
        return;
    }

    source.getNotificationComponent().setFinished();
    remove_displayed_notification(target);
}

function is_on_dev() {
    return window.location.href === "https://miktaew.github.io/yet-another-idle-rpg-dev/";
}
function is_on_main() {
    return window.location.href === "https://miktaew.github.io/yet-another-idle-rpg/";
}

function is_JSON(str) {
    try {
        return (JSON.parse(str) && !!str);
    } catch (e) {
        return false;
    }
}

/**
 * puts all important stuff into a string
 * @returns string with save data
 */
function create_save() {
    try{
        const save_data = {};
        save_data["game version"] = game_version;
        save_data["current time"] = current_game_time;
        save_data["language"] = language;
        save_data.saved_at = get_date();
        save_data.total_playtime = game_stats.total_playtime;
        save_data.total_deaths = game_stats.total_deaths;
        save_data.total_crafting_attempts = game_stats.total_crafting_attempts;
        save_data.total_crafting_successes = game_stats.total_crafting_successes;
        save_data.total_kills = game_stats.total_kills;
        save_data.total_crits_done = game_stats.total_crits_done;
        save_data.total_crits_taken = game_stats.total_crits_taken;
        save_data.total_hits_done = game_stats.total_hits_done;
        save_data.total_hits_taken = game_stats.total_hits_taken;
        save_data.strongest_hit = game_stats.strongest_hit;
        save_data.gathered_materials = game_stats.gathered_materials;
        save_data.global_flags = global_flags;
        save_data.last_rewarded_export = last_rewarded_export || 0;
        save_data["character"] = {
                                name: character.name, titles: character.titles,
                                bio: character.getBio(), equipment: character.getEquipment(),
                                money: character.money, 
                                xp: {
                                    total_xp: character.getTotalXP(),
                                },
                                hp_to_full: full_stats.max_health - full_stats.health,
                                stamina_to_full: full_stats.max_stamina - full_stats.stamina,
                                reputation: character.reputation,
                            };
        //stats don't get saved, they will be recalculated upon loading

        save_data.rain_counter = rain_counter;
        save_data.cold_status_counters = cold_status_counters;

        save_data.are_finished_quests_hidden = document.getElementById("quest_hiding_button").checked;
       
        //Object.keys(character.getEquipment()).forEach(key =>{
            //save_data["character"].equipment[key] = true;
            //need to rewrite equipment loading first
        //});

        save_data["favourite_consumables"] = favourite_consumables;
        save_data["favourite_items"] = favourite_items;

        save_data["skill_category_order"] = skill_category_order;

        save_data["levels"] = {};

        Object.keys(levels).forEach(key => {
            save_data["levels"][key] = {};

            Object.keys(levels[key]).forEach(levelable_key => {
                const levelable = levels[key][levelable_key];

                save_data["levels"][key][levelable_key] = {
                    total_xp: levelable.total_xp,
                    skill_xp: {},
                };

                Object.keys(levelable.skill_progress).forEach(skill_id => {
                    save_data["levels"][key][levelable_key].skill_xp[skill_id] = levelable.skill_progress[skill_id].total_xp;
                });
            });
        });
        
        save_data["current location"] = current_location.id;

        save_data["locations"] = {};
        Object.keys(locations).forEach(function(key) { 
            save_data["locations"][key] = {};

            if(locations[key].tags.combat_zone && locations[key].enemy_groups_killed) {
                save_data["locations"][key]["enemy_groups_killed"] = locations[key].enemy_groups_killed;
            }

            if(locations[key].actions) {
                save_data["locations"][key]["actions"] = {};
                Object.keys(locations[key].actions).forEach(action_key => {
                    if(locations[key].actions[action_key].isUnlocked()) {
                        save_data["locations"][key]["actions"][action_key] = {};
                        if(locations[key].actions[action_key].keep_progress) {
                            save_data["locations"][key]["actions"][action_key].accumulated_progress = locations[key].actions[action_key].accumulated_progress;
                        }
                        if(locations[key].actions[action_key].repeatable) {
                            save_data["locations"][key]["actions"][action_key].completion_count = locations[key].actions[action_key].completion_count;
                        }
                    }
                    
                });
            }
        }); //save locations' (and their activities'/actions') unlocked status and their killcounts

        save_data.favourite_locations = favourite_locations;


        if(current_activity) {
            save_data["current_activity"] = {activity_id: current_activity.id,
                                             earnings: current_activity.earnings,
                                             gathering_time: current_activity.gathering_time,
                                             gathered_materials: current_activity.gathered_materials,
                                            };
        }

        //all the unlock/finish/lock statues
        save_data["availabilities"] = {};

        Object.keys(availabilities).forEach(category_key => {
            save_data["availabilities"][category_key] = {};
            Object.keys(availabilities[category_key]).forEach(availability_id => {
                save_data["availabilities"][category_key][availability_id] = status_to_flag(availabilities[category_key][availability_id].getStatus());
            }); 
        });


        save_data["npcs"] = {};
        const npcs = NPCRegistry.getAll();
        Object.keys(npcs).forEach(npc_key => {
            //const npc_availability = npcs[npc_key].getAvailabilityComponent();
            //const dialogue_availability = npcs[npc_key].getDialogueAvailability();
            //const trader_availability = npcs[npc_key].getTraderAvailability();

            const dialogue = npcs[npc_key].getDialogueComponent();
            const trader = npcs[npc_key].getTraderComponent();

            save_data["npcs"][npc_key] = {
                dialogue: {
                    textlines: {},
                    actions: {},
                },
                trader: {
                    last_refresh: (trader.last_refresh == -1 || trader?.can_refresh?.())? -1 : trader.last_refresh,
                }
            }

            
            /*
            no need to save since availabilities get saved separately?

            //write_availability_status(save_data["npcs"][npc_key], npc_availability);
            //write_availability_status(save_data["npcs"][npc_key]["dialogue"], dialogue_availability);
            //write_availability_status(save_data["npcs"][npc_key]["trader"], trader_availability);

            Object.keys(dialogue.textlines).forEach(textline_key => {
                //const textline_availability = dialogue.textlines[textline_key].getAvailabilityComponent();
                save_data["npcs"][npc_key]["dialogue"]["textlines"][textline_key] = {};
                //write_availability_status(save_data["npcs"][npc_key]["dialogue"]["textlines"][textline_key], textline_availability);
            });
            */

            Object.keys(dialogue.actions).forEach(action_key => {
                //const action_availability = dialogue.actions[action_key].getAvailabilityComponent();
                save_data["npcs"][npc_key]["dialogue"]["actions"][action_key] = {};
                //write_availability_status(save_data["npcs"][npc_key]["dialogue"]["actions"][action_key], action_availability);

                save_data["npcs"][npc_key]["dialogue"]["actions"][action_key]["accumulated_progress"] = dialogue.actions[action_key].getCurrentProgress();
                save_data["npcs"][npc_key]["dialogue"]["actions"][action_key]["completion_count"] = dialogue.actions[action_key].getCompletionCount();
            });
        });

        save_data["inventories"] = {};
        Object.keys(inventories).forEach(inventory_category => {
            save_data["inventories"][inventory_category] = {};
            Object.keys(inventories[inventory_category]).forEach(inventory_owner => {
                save_data["inventories"][inventory_category][inventory_owner] = {};
                const items = inventories[inventory_category][inventory_owner].getItems();
                Object.keys(items).forEach(inventory_key => {
                    save_data["inventories"][inventory_category][inventory_owner][inventory_key] = {count: items[inventory_key].count};
                });
            });
        });

        save_data["books"] = {};
        Object.keys(book_stats).forEach(book => {
            if(book_stats[book].accumulated_time > 0) {
                save_data["books"][book] = {
                    accumulated_time: book_stats[book].accumulated_time
                };
            }
        });

        save_data["quests"] = {};
        Object.keys(quests).forEach(quest_id => {
            //save quest status and their tasks' statuses

            save_data["quests"][quest_id] = {
                is_active: quest_id in active_quests,
                is_finished: quests[quest_id].isFinished(),
                task_status: [],
            };

            for(let i = 0; i < quests[quest_id].quest_tasks.length; i++) {
                if(quests[quest_id].quest_tasks[i].isFinished()) {
                    save_data["quests"][quest_id].task_status[i] = {is_finished: true};
                } else {
                    if(quest_id in active_quests){
                        //save the progress and return, as only up to the first not-completed needs to be saved, anything after that cannot have  progress
                        save_data["quests"][quest_id].task_status[i] = {progress: active_quests[quest_id].quest_tasks[i].task_condition};
                        return;
                    }
                }
            }
        });

        save_data["is_reading"] = is_reading;

        save_data["is_sleeping"] = is_sleeping;

        save_data["active_effects"] = active_effects;

        save_data["pending_rewards"] = pending_rewards;

        save_data["enemy_killcount"] = enemy_killcount;
        save_data["item_log"] = item_log.items;

        save_data["loot_sold_count"] = loot_sold_count;

        save_data["last_combat_location"] = last_combat_location;
        save_data["last_location_with_bed"] = last_location_with_bed;

        save_data["options"] = game_options;

        save_data["stances"] = {};
        save_data["current_stance"] = current_stance;
        save_data["selected_stance"] = selected_stance;
        save_data["faved_stances"] = faved_stances;

        save_data["message_filters"] = {
            unlocks: document.documentElement.style.getPropertyValue('--message_unlocks_display') !== "none",
            events: document.documentElement.style.getPropertyValue('--message_events_display') !== "none",
            combat: document.documentElement.style.getPropertyValue('--message_combat_display') !== "none",
            loot: document.documentElement.style.getPropertyValue('--message_loot_display') !== "none",
            background: document.documentElement.style.getPropertyValue('--message_background_display') !== "none",
            crafting: document.documentElement.style.getPropertyValue('--message_crafting_display') !== "none",
        };

        save_data["skill_list_state"] = {};
        for (let i = 0; i < skill_list.childElementCount; i++) {
            save_data["skill_list_state"][i] = skill_list.children[i].classList.contains("skill_category_expanded");
        }

        return JSON.stringify(save_data);
    } catch(error) {
        console.error("Something went wrong on saving the game!");
        console.error(error);
        log_message("FAILED TO CREATE A SAVE FILE, PLEASE CHECK CONSOLE FOR ERRORS AND REPORT IT", "message_critical");
    }
} 

//encodes provided text (presumably: JSONified save data) to base64, necessary as 'btoa' does not support any characters outside of Latin1 encoding
function to_base64(text) {
    const bytes = new TextEncoder().encode(text);
    let latin1 = "";
    for(let i = 0; i < bytes.length; i++) {
        latin1 += String.fromCharCode(bytes[i]);
    }
    return btoa(latin1);
}

function from_base64(encoded) {
    const latin1 = atob(encoded);
    const bytes = new Uint8Array(latin1.length);
    for(let i = 0; i < latin1.length; i++) {
        bytes[i] = latin1.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
}

/**
 * called from index.html
 * @returns save string encoded to base64
 */
function save_to_file() {
    if(Date.now() - last_rewarded_export > config.time_between_export_rewards) {
        last_rewarded_export = Date.now();
        give_export_reward();
    }

    //will create save twice...
    save_progress();
    return to_base64(create_save());
}

/**
 * saves game state to localStorage, on manual saves also logs message about it being done
 * @param {Boolean} is_manual 
 */
function save_to_localStorage({key, is_manual}) {
    const save = create_save();
    if(save) {
        localStorage.setItem(key, save);
        if(is_manual) {
            log_message("Saved the game manually");
            save_counter = 0;
        }
    }
    return JSON.parse(save).saved_at;
}

function save_progress() {
    if(is_on_dev()) {
        save_to_localStorage({key: dev_save_key, is_manual: true});
    } else {
        save_to_localStorage({key: save_key, is_manual: true});
    }
}

//core function for loading
function load(save_data) {
    try{
        //single loading method
        
        //current enemies are not saved

        let any_warnings = false;

        current_game_time.loadTime(save_data["current time"]);
        time_field.innerText = current_game_time.toString();
        //set game time

        Object.keys(save_data.global_flags||{}).forEach(flag => {
            
            if(flag === "is_deep_forest_beaten") { //compatibility for pre-0.5
                global_flags["is_strength_proved"] = save_data.global_flags[flag];
            } else {
                global_flags[flag] = save_data.global_flags[flag];
            }
        });

        if(save_data.language) {
            if(languages[save_data.language]) {
                language = save_data.language;
            } else {
                if(save_data.language !== "mofu_english") {
                    console.warn(`Language ${save_data.language} could not be found.`);
                }
            }
            
        }

        //if last export was in past, read normally; if last export was somehow in feature, replace it with "this moment", 
        //for some edge cases like people having wrong year in their system and then fixing it
        last_rewarded_export = save_data.last_rewarded_export < Date.now() ? (save_data.last_rewarded_export || last_rewarded_export) : Date.now();

        game_stats.total_playtime = save_data.total_playtime || 0;
        game_stats.total_deaths = save_data.total_deaths || 0;
        game_stats.total_crafting_attempts = save_data.total_crafting_attempts || 0;
        game_stats.total_crafting_successes = save_data.total_crafting_successes || 0;
        game_stats.total_kills = save_data.total_kills || 0;
        game_stats.total_crits_done = save_data.total_crits_done || 0;
        game_stats.total_crits_taken = save_data.total_crits_taken || 0;
        game_stats.total_hits_done = save_data.total_hits_done || 0;
        game_stats.total_hits_taken = save_data.total_hits_taken || 0;
        game_stats.strongest_hit = save_data.strongest_hit || 0;
        game_stats.gathered_materials = save_data.gathered_materials || {};

        name_field.value = save_data.character.name;
        character.name = save_data.character.name;
        const bio = character.getBioComponent();
        Object.keys(bio).forEach(info => {
            bio[info] = save_data.character?.bio?.[info];
        });

        last_location_with_bed = save_data.last_location_with_bed;
        last_combat_location = save_data.last_combat_location;

        game_options.uniform_text_size_in_action = save_data.options?.uniform_text_size_in_action;
        option_uniform_textsize(game_options.uniform_text_size_in_action);

        game_options.auto_return_to_bed = save_data.options?.auto_return_to_bed;
        option_bed_return(game_options.auto_return_to_bed);

        game_options.disable_combat_autoswitch = save_data.options?.disable_combat_autoswitch;
        option_combat_autoswitch(game_options.disable_combat_autoswitch);

        game_options.remember_message_log_filters = save_data.options?.remember_message_log_filters;
        if(save_data.message_filters) {
            Object.keys(message_log_filters).forEach(filter => {
                message_log_filters[filter] = save_data.message_filters[filter] ?? true;
            })
        }

        option_remember_filters(game_options.remember_message_log_filters);


        game_options.do_background_animations = save_data.options?.do_background_animations;
        option_do_background_animations(game_options.do_background_animations);

        game_options.skip_play_button = save_data.options?.skip_play_button;
        option_skip_play_button(game_options.skip_play_button);

        game_options.mofu_mofu_mode = save_data.options?.mofu_mofu_mode;
        option_mofu_mofu_mode(game_options.mofu_mofu_mode);

        game_options.do_enemy_onhit_animations = save_data.options?.do_enemy_onhit_animations;
        option_do_enemy_onhit_animations(game_options.do_enemy_onhit_animations);

        game_options.expo_threshold = save_data.options?.expo_threshold;
        option_expo_threshold(game_options.expo_threshold);

        game_options.hide_max_level_skills = save_data.options?.hide_max_level_skills;
        option_hide_max_level_skills(game_options.hide_max_level_skills);

        game_options.use_text_outlines_for_tooltips = save_data.options?.use_text_outlines_for_tooltips;
        option_use_text_outlines_for_tooltips(game_options.use_text_outlines_for_tooltips);

        game_options.use_text_outlines_for_bars = save_data.options?.use_text_outlines_for_bars;
        option_use_text_outlines_for_bars(game_options.use_text_outlines_for_bars);

        document.getElementById("quest_hiding_button").checked = save_data.are_finished_quests_hidden;
        change_completed_quest_visibility();

        //compatibility for old saves, can be removed at some point
        const is_from_before_eco_rework = compare_game_version("v0.3.5", save_data["game version"]) == 1;

        character.money = (save_data.character.money || 0) * ((is_from_before_eco_rework == 1)*10 || 1);
        update_displayed_money();

        rain_counter = save_data.rain_counter || 0;
        for(let i = 0; i < save_data.cold_status_counters?.length; i++) {
            cold_status_counters[i] = save_data.cold_status_counters[i] || 0;
        }

        Object.keys(save_data.favourite_consumables || {}).forEach(key => {
            favourite_consumables[key] = true;
        });
        Object.keys(save_data.favourite_items || {}).forEach(key =>{
            favourite_items[key] = true;
        })

        update_displayed_reputation();

        set_loading_screen_progress("Checking out your books");
        
        if(save_data.skill_category_order) {
            save_data.skill_category_order.forEach((elem, idx) => {
                skill_category_order[idx] = elem;
            });
        }

        Object.keys(save_data["availabilities"] || {}).forEach(category_key => {
            if(!availabilities[category_key]) {
                console.error(`No such category of availability having elements as "${category_key}"`);
                return;
            }
            Object.keys(save_data["availabilities"][category_key]).forEach(availability_id => {
                if(!availabilities[category_key][availability_id]) {
                    console.error(`No such element with availability as "${category_key}" -> "${availability_id}"`);
                    return;
                }

                availabilities[category_key][availability_id].setStatus(flag_to_status(save_data["availabilities"][category_key][availability_id]));
            });
        });

        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            if(save_data.books) {
                let total_book_xp = 0;
                const literacy_xp = save_data.skills["Literacy"].total_xp;
                Object.keys(save_data.books).forEach(book=>{
                    if(!item_templates[book]) {
                        console.warn(`Book ${book} couldn't be found and was skipped!`);
                        any_warnings = true;
                    }

                    if(save_data.books[book].accumulated_time > 0) {
                        if(save_data.books[book].is_finished) {
                            item_templates[book].setAsFinished();
                            character.addBookBonus(book_stats[book].bonuses);
                            process_rewards({rewards: book_stats[book].rewards, only_unlocks: true, inform_overall: false, is_from_loading: true});

                            total_book_xp += book_stats[book].required_time * book_stats[book].literacy_xp_rate;
                        } else {
                            item_templates[book].addProgress(save_data.books[book].accumulated_time);
                            total_book_xp += book_stats[book].accumulated_time * book_stats[book].literacy_xp_rate;
                        }
                    }

                    update_booklist_entry(book, save_data.books[book].is_finished);
                });
                if(total_book_xp > literacy_xp) {
                    add_xp_to_skill({skill: skills["Literacy"], should_info: false, xp_to_add: total_book_xp, use_bonus: false, cap_gained_xp: false, is_from_loading: true});
                    console.warn(`Saved XP for "Literacy skill" was less than it should be based on progress with books (${literacy_xp} vs ${total_book_xp}), so it was adjusted to match it!`);
                    any_warnings = true;
                } else {
                    add_xp_to_skill({skill: skills["Literacy"], should_info: false, xp_to_add: literacy_xp, use_bonus: false, cap_gained_xp: false, is_from_loading: true});
                }
            }
        } else {
            if(save_data.books) {
                let total_book_xp = 0;
                const literacy_xp = save_data.levels["person"]["main_character"].skill_xp["Literacy"];
                Object.keys(save_data.books).forEach(book_id=>{
                    if(!item_templates[book_id]) {
                        console.warn(`Book ${book_id} couldn't be found and was skipped!`);
                        any_warnings = true;
                    }

                    if(save_data.books[book_id].accumulated_time > 0) {

                        item_templates[book_id].addProgress(save_data.books[book_id].accumulated_time);
                        total_book_xp += book_stats[book_id].accumulated_time * book_stats[book_id].literacy_xp_rate;
                        
                        if(item_templates[book_id].isFinished()) {
                            character.addBookBonus(book_stats[book_id].bonuses);
                            process_rewards({rewards: book_stats[book_id].rewards, only_unlocks: true, inform_overall: false, is_from_loading: true});
                        }
                    }

                    update_booklist_entry(book_id, save_data.books[book_id].is_finished);
                });
                if(total_book_xp > literacy_xp) {
                    add_xp_to_skill({skill: skills["Literacy"], should_info: false, xp_to_add: total_book_xp, use_bonus: false, cap_gained_xp: false, is_from_loading: true});
                    console.warn(`Saved XP for "Literacy skill" was less than it should be based on progress with books (${literacy_xp} vs ${total_book_xp}), so it was adjusted to match it!`);
                    any_warnings = true;
                } else {
                    add_xp_to_skill({skill: skills["Literacy"], should_info: false, xp_to_add: literacy_xp, use_bonus: false, cap_gained_xp: false, is_from_loading: true});
                }
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            add_xp_to_character(save_data.character.xp.total_xp, false);
            Object.keys(save_data.skills).forEach(key => { 
                if(key === "Literacy") {
                    return; //done separately, for compatibility with older saves (can be eventually removed)
                }
                if(skills[key] && !skills[key].is_parent){
                    if(save_data.skills[key].total_xp > 0) {
                        add_xp_to_skill({
                                            skill: skills[key], xp_to_add: save_data.skills[key].total_xp, 
                                            should_info: false, add_to_parent: true, use_bonus: false, cap_gained_xp: false,
                                            is_from_loading: true
                                        });
                    }
                } else if(save_data.skills[key].total_xp > 0) {
                        console.warn(`Skill "${key}" couldn't be found!`);
                        any_warnings = true;
                }
            }); //add xp to skills


            //unlock stances
            if(save_data["stances"]) {
                Object.keys(save_data["stances"]).forEach(stance => {
                    if(save_data["stances"]) {
                        stances[stance].setUnlocked();
                    } 
                });
            }
        } else {
            Object.keys(save_data.levels).forEach(category => {
                if(!levels[category]) {
                    console.warn(`XP owner category "${category}" couldn't be found!`);
                    return;
                }
                Object.keys(save_data.levels[category]).forEach(xp_target => {
                    if(!levels[category][xp_target]) {
                        console.warn(`XP target "${xp_target}" couldn't be found!`);
                        return;
                    }

                    if(xp_target === hero_id) {
                        add_xp_to_character(save_data.levels[category][xp_target].total_xp, false, false);
                    } else {
                        levels[category][xp_target].addXP({xp_to_add: save_data.levels[category][xp_target].total_xp, use_bonus: false});
                    }

                    Object.keys(save_data.levels[category][xp_target].skill_xp).forEach(skill_id => {
                        if(!skills[skill_id]) {
                            console.warn(`Skill "${skill_id}" couldn't be found!`);
                            return;
                        }

                        if(xp_target === hero_id) {
                            add_xp_to_skill({
                                skill: skills[skill_id], 
                                xp_to_add: save_data.levels[category][xp_target].skill_xp[skill_id],
                                should_info: false,
                                use_bonus: false,
                                add_to_parent: true,
                                cap_gained_xp: false,
                                is_from_loading: true,
                            });
                        } else {
                            levels[category][xp_target].addXPToSkill({
                                skill: skills[skill_id], 
                                xp_to_add: save_data.levels[category][xp_target].skill_xp[skill_id],
                                should_info: false,
                                use_bonus: false,
                                add_to_parent: true,
                                cap_gained_xp: false,
                            });
                        }
                    });
                });
            });
        }

        update_displayed_stance_list(current_stance);

        if(save_data.faved_stances) {
            Object.keys(save_data.faved_stances).forEach(stance_id=> {
                if(stances[stance_id] && stances[stance_id].isUnlocked()) {
                    fav_stance(stance_id);
                }
            });
        }
        update_displayed_faved_stances();

        if(save_data.current_stance) {
            current_stance = stances[save_data.current_stance.id] || stances[save_data.current_stance];
            selected_stance = stances[save_data.selected_stance.id] || stances[save_data.selected_stance];

            change_stance({stance_id: selected_stance.id});
        }

        Object.keys(save_data.character.equipment).forEach(function(key){
            if(save_data.character.equipment[key] != null) {
                const quality_mult = compare_game_version("v0.4.4", save_data["game version"]) == 1?100:1; //x100 if its from before quality rework
                if(key === "weapon") {
                    const {quality, equip_slot} = save_data.character.equipment[key];
                    let components;
                    if(save_data.character.equipment[key].components) {
                        components = save_data.character.equipment[key].components
                    } else {
                        const {head, handle} = save_data.character.equipment[key];
                        components = {head, handle};
                    }

                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                    if(!item_templates[components.head]){
                        console.warn(`Skipped item: weapon head component "${components.head}" couldn't be found!`);
                        any_warnings = true;
                    } else if(!item_templates[components.handle]) {
                        console.warn(`Skipped item: weapon handle component "${components.handle}" couldn't be found!`);
                        any_warnings = true;
                    } else {
                        const item = getItem({components, quality:quality*quality_mult, equip_slot, item_type: "EQUIPPABLE"});
                        character._equipItem(item, true);
                    }
                } else if(key === "off-hand") {
                    const {quality, equip_slot} = save_data.character.equipment[key];
                    let components;
                    if(save_data.character.equipment[key].components) {
                        components = save_data.character.equipment[key].components
                    } else {
                        const {shield_base, handle} = save_data.character.equipment[key];
                        components = {shield_base, handle};
                    }

                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                    if(!item_templates[components.shield_base]){
                        console.warn(`Skipped item: shield base component "${components.shield_base}" couldn't be found!`);
                        any_warnings = true;
                    } else if(!item_templates[components.handle]) {
                        console.warn(`Skipped item: shield handle "${components.handle}" couldn't be found!`);
                        any_warnings = true;
                    } else {
                        const item = getItem({components, quality:quality*quality_mult, equip_slot, item_type: "EQUIPPABLE"});
                        character._equipItem(item, true);
                    }
                } else if(save_data.character.equipment[key].equip_slot === "artifact" || save_data.character.equipment[key].tags?.tool) {
                    //no components
                    character._equipItem(getItem({...item_templates[save_data.character.equipment[key].id]}), true);
                } else { //armor
                    
                    const {quality, equip_slot} = save_data.character.equipment[key];
                    
                    if(save_data.character.equipment[key].components && save_data.character.equipment[key].components.internal.includes(" [component]")) {
                        //compatibility for armors from before v0.4.3
                        const item = getItem({...item_templates[save_data.character.equipment[key].components.internal.replace(" [component]","")], quality:quality*quality_mult});
                        character._equipItem(item, true);
                    } else if(save_data.character.equipment[key].components) {
                        let components = save_data.character.equipment[key].components;
                        
                        Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                        if(!item_templates[components.internal]){
                            console.warn(`Skipped item: internal armor component "${components.internal}" couldn't be found!`);
                            any_warnings = true;
                        } else if(components.external && !item_templates[components.external]) {
                            console.warn(`Skipped item: external armor component "${components.external}" couldn't be found!`);
                            any_warnings = true;
                        } else {
                            const item = getItem({components, quality:quality*quality_mult, equip_slot, item_type: "EQUIPPABLE"});
                            character._equipItem(item, true);
                        }
                    } else {
                        const item = getItem({...item_templates[save_data.character.equipment[key].name], quality:quality*quality_mult});
                        character._equipItem(item, true);
                    }

                }
            }
        }); //equip proper items

        if(character.getEquipment().weapon === null) {
            character._equipItem(null, true);
        }

        if(save_data.item_log) {
            item_log.items = save_data.item_log;
        }
        update_displayed_item_log();

        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            const item_list = [];

            Object.keys(save_data.character.inventory).forEach(key => {
                if(is_JSON(key)) {
                    //case where this is False is left as compatibility for saves before v0.4.4
                    let {id, components, quality} = JSON.parse(key);
                    if(id && !quality) { 
                        //id is just a key of item_templates
                        //if it's present, item is "simple" (no components)
                        //and if it has no quality, it's something non-equippable
                        const mapped_item = get_item_mapping(id);
                        id = mapped_item.item_id;
                        if(item_templates[id]) {
                            const new_item_key = item_templates[id].getInventoryKey();

                            if(id === "Coal" && is_a_older_than_b(save_data["game version"], "v0.4.6.12")) {
                                item_list.push({item_key: item_templates["Charcoal"].getInventoryKey(), count: save_data.character.inventory[key].count, quality: quality});
                            } else {
                                item_list.push({item_key: new_item_key, count: Math.round(mapped_item.item_count * save_data.character.inventory[key].count), quality: quality});
                            }
                        } else {
                            console.warn(`Inventory item "${key}" from save on version "${save_data["game version"]} couldn't be found!`);
                            any_warnings = true;
                            return;
                        }
                    } else if(components) {
                        Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                        const {head, handle, shield_base, internal, external} = components;
                        if(head) { //weapon
                            if(!item_templates[head]){
                                console.warn(`Skipped item: weapon head component "${head}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else if(!item_templates[handle]) {
                                console.warn(`Skipped item: weapon handle component "${handle}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else {
                                const item = getItem({components, quality, equip_slot: "weapon", item_type: "EQUIPPABLE"});
                                item_list.push({item_key: item.getInventoryKey(), count: save_data.character.inventory[key].count, quality: quality});
                            }
                        } else if(shield_base){ //shield
                            if(!item_templates[shield_base]){
                                console.warn(`Skipped item: shield base component "${shield_base}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else if(!item_templates[handle]) {
                                console.warn(`Skipped item: shield handle component "${handle}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else {
                                const item = getItem({components, quality, equip_slot: "off-hand", item_type: "EQUIPPABLE"});
                                item_list.push({item_key: item.getInventoryKey(), count: save_data.character.inventory[key].count, quality: quality});
                            }
                        } else if(internal) { //armor
                            if(!item_templates[internal]){
                                console.warn(`Skipped item: internal armor component "${internal}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else if(!item_templates[external]) {
                                console.warn(`Skipped item: external armor component "${external}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else {
                                let equip_slot = getArmorSlot(internal);
                                if(!equip_slot) {
                                    return;
                                }
                                const item = getItem({components, quality, equip_slot:  getArmorSlot(internal), item_type: "EQUIPPABLE"});
                                item_list.push({item_key: item.getInventoryKey(), count: save_data.character.inventory[key].count, quality: quality});
                            }
                        } else {
                            console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} seems to refer to non-existing item type!`);
                        }
                    } else if(quality) { //no comps but quality (clothing / artifact /)
                        const item_id = get_component_name(id);
                        //const new_item_key = item_templates[item_id].getInventoryKey();
                        item_list.push({item_id: item_id, count: save_data.character.inventory[key].count, quality: quality});
                    } else {
                        console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} is incorrect!`);
                    }
                } else { //older savefile, probably can be deleted at this point
                    if(Array.isArray(save_data.character.inventory[key])) { //is a list of unstackable items (equippables or books), needs to be added 1 by 1
                        for(let i = 0; i < save_data.character.inventory[key].length; i++) {
                            if(save_data.character.inventory[key][i].item_type === "EQUIPPABLE" ) {
                                if(save_data.character.inventory[key][i].equip_slot === "weapon") {
                                    
                                    const {quality} = save_data.character.inventory[key][i];
                                    let components;
                                    if(save_data.character.inventory[key][i].components) {
                                        components = save_data.character.inventory[key][i].components
                                    } else {
                                        const {head, handle} = save_data.character.inventory[key][i];
                                        components = {head, handle};
                                    }

                                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                    if(!item_templates[components.head]){
                                        console.warn(`Skipped item: weapon head component "${components.head}" couldn't be found!`);
                                        any_warnings = true;
                                    } else if(!item_templates[components.handle]) {
                                        console.warn(`Skipped item: weapon handle component "${components.handle}" couldn't be found!`);
                                        any_warnings = true;
                                    } else {
                                        const item = getItem({item_type: "EQUIPPABLE", equip_slot: "weapon", components});
                                        item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                    }
                                } else if(save_data.character.inventory[key][i].equip_slot === "off-hand") {
                                    const {quality} = save_data.character.inventory[key][i];
                                    let components;
                                    if(save_data.character.inventory[key][i].components) {
                                        components = save_data.character.inventory[key][i].components
                                    } else {
                                        const {shield_base, handle} = save_data.character.inventory[key][i];
                                        components = {shield_base, handle};
                                    }

                                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                    if(!item_templates[components.shield_base]){
                                        console.warn(`Skipped item: shield base component "${components.shield_base}" couldn't be found!`);
                                        any_warnings = true;
                                    } else if(!item_templates[components.handle]) {
                                        console.warn(`Skipped item: shield handle "${components.handle}" couldn't be found!`);
                                        any_warnings = true;
                                    } else {
                                        const item = getItem({item_type: "EQUIPPABLE", equip_slot: "off-hand", components});
                                        item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                    }
                                } else if(save_data.character.inventory[key][i].equip_slot === "artifact" || save_data.character.inventory[key][i].equip_slot === "amulet") {
                                    item_list.push({item_key: key, count: 1});
                                } else { //armor    
                                    if(save_data.character.inventory[key][i].components && save_data.character.inventory[key][i].components.internal.includes(" [component]")) {
                                        //compatibility for armors from before v0.4.3
                                        //const item = getItem({item_type: "EQUIPPABLE", equip_slot: "weapon", components});
                                        item_list.push({item_key: key, count: 1});
                                    } else if(save_data.character.inventory[key][i].components) {
                                        let components = save_data.character.inventory[key][i].components;

                                        Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                        if(!item_templates[components.internal]){
                                            console.warn(`Skipped item: internal armor component "${components.internal}" couldn't be found!`);
                                            any_warnings = true;
                                        } else if(components.external && !item_templates[components.external]) {
                                            console.warn(`Skipped item: external armor component "${components.external}" couldn't be found!`);
                                            any_warnings = true;
                                        } else {
                                            const item = getItem({item_type: "EQUIPPABLE", components});
                                            item_list.push({item_key: item.getInventoryKey(), count: 1, quality: save_data.character.inventory[key][i].quality*100});
                                        }
                                    } else {
                                        item_list.push({item_id: key, count: 1});
                                    }
                                }
                            } else {
                                item_list.push({item_id: key, count: 1, quality: save_data.character.inventory[key][i].quality*100});
                            }
                            
                        }
                    } else { //is stackable 
                        if(item_templates[key]) {
                            item_list.push({item_id: key, count: save_data.character.inventory[key].count});
                        } else {
                            console.warn(`Inventory item "${key}" from save on version "${save_data["game version"]}" couldn't be found!`);
                            any_warnings = true;
                            return;
                        }
                    }
                }
            }); //add all loaded items to list

            const skip_item_log = !is_a_older_than_b(save_data["game version"], "v0.5.5.9");
            character.addToInventory(item_list, skip_item_log); // and then to inventory
        } else {
            Object.keys(save_data["inventories"]).forEach(inventory_category => {
                if(!inventories[inventory_category]) {
                    console.warn(`No such inventory category as "${inventory_category}" was found`);
                    any_warnings = true;
                    return;
                }
                Object.keys(save_data["inventories"][inventory_category]).forEach(inventory_owner => {

                    const saved_inventory = save_data["inventories"][inventory_category][inventory_owner];
                    const inventory = inventories[inventory_category][inventory_owner];
                    const item_list = [];

                    if(!inventory) {
                        console.warn(`No such inventory owner as "${inventory_owner}" was found`);
                        any_warnings = true;
                        return;
                    }

                    Object.keys(saved_inventory).forEach(key => {
                        let {id, components, quality} = JSON.parse(key);
                        if(id && !quality) { 
                            //id is just a key of item_templates
                            //if it's present, item is "simple" (no components)
                            //and if it has no quality, it's something non-equippable
                            const mapped_item = get_item_mapping(id);
                            id = mapped_item.item_id;
                            if(item_templates[id]) {
                                const new_item_key = item_templates[id].getInventoryKey();

                                if(id === "Coal" && is_a_older_than_b(save_data["game version"], "v0.4.6.12")) {
                                    item_list.push({item_key: item_templates["Charcoal"].getInventoryKey(), count: saved_inventory[key].count, quality: quality});
                                } else {
                                    item_list.push({item_key: new_item_key, count: Math.round(mapped_item.item_count * saved_inventory[key].count), quality: quality});
                                }
                            } else {
                                console.warn(`Inventory item "${key}" from save on version "${save_data["game version"]} couldn't be found!`);
                                any_warnings = true;
                                return;
                            }
                        } else if(components) {
                            Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                            const {head, handle, shield_base, internal, external} = components;
                            if(head) { //weapon
                                if(!item_templates[head]){
                                    console.warn(`Skipped item: weapon head component "${head}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[handle]) {
                                    console.warn(`Skipped item: weapon handle component "${handle}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    const item = getItem({components, quality, equip_slot: "weapon", item_type: "EQUIPPABLE"});
                                    item_list.push({item_key: item.getInventoryKey(), count: saved_inventory[key].count, quality: quality});
                                }
                            } else if(shield_base){ //shield
                                if(!item_templates[shield_base]){
                                    console.warn(`Skipped item: shield base component "${shield_base}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[handle]) {
                                    console.warn(`Skipped item: shield handle component "${handle}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    const item = getItem({components, quality, equip_slot: "off-hand", item_type: "EQUIPPABLE"});
                                    item_list.push({item_key: item.getInventoryKey(), count: saved_inventory[key].count, quality: quality});
                                }
                            } else if(internal) { //armor
                                if(!item_templates[internal]){
                                    console.warn(`Skipped item: internal armor component "${internal}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[external]) {
                                    console.warn(`Skipped item: external armor component "${external}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    let equip_slot = getArmorSlot(internal);
                                    if(!equip_slot) {
                                        return;
                                    }
                                    const item = getItem({components, quality, equip_slot:  getArmorSlot(internal), item_type: "EQUIPPABLE"});
                                    item_list.push({item_key: item.getInventoryKey(), count: saved_inventory[key].count, quality: quality});
                                }
                            } else {
                                console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} seems to refer to non-existing item type!`);
                            }
                        } else if(quality) { //no comps but quality (clothing / artifact /)
                            const item_id = get_component_name(id);
                            //const new_item_key = item_templates[item_id].getInventoryKey();
                            item_list.push({item_id: item_id, count: saved_inventory[key].count, quality: quality});
                        } else {
                            console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} is incorrect!`);
                        }
                    });
                    
                    if(inventory_owner === hero_id) {
                        character.addToInventory(item_list, true);
                    } else {
                        inventory.addToInventory(item_list);
                    }
                });
            });
        }

        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            const storage_item_list = [];
            if(save_data.player_storage) {
                Object.keys(save_data.player_storage.inventory).forEach(function(key){
                    if(is_JSON(key)) {
                        let {id, components, quality} = JSON.parse(key);
                        if(id && !quality) { 
                            //id is just a key of item_templates
                            //if it's present, item is "simple" (no components)
                            //and if it has no quality, it's something non-equippable

                            const mapped_item = get_item_mapping(id);
                            id = mapped_item.item_id;

                            if(item_templates[id]) {
                                const new_item_key = item_templates[id].getInventoryKey();
                                storage_item_list.push({item_key: new_item_key, count: Math.round(mapped_item.item_count * save_data.player_storage.inventory[key].count), quality: quality});
                            } else {
                                console.warn(`Inventory item "${key}" from save on version "${save_data["game version"]} couldn't be found!`);
                                any_warnings = true;
                                return;
                            }
                        } else if(components) {

                            Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                            const {head, handle, shield_base, internal, external} = components;
                            if(head) { //weapon
                                if(!item_templates[head]){
                                    console.warn(`Skipped item: weapon head component "${head}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[handle]) {
                                    console.warn(`Skipped item: weapon handle component "${handle}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    const item = getItem({components, quality, equip_slot: "weapon", item_type: "EQUIPPABLE"});
                                    storage_item_list.push({item_key: item.getInventoryKey(), count: save_data.player_storage.inventory[key].count, quality: quality});
                                }
                            } else if(shield_base){ //shield
                                if(!item_templates[shield_base]){
                                    console.warn(`Skipped item: shield base component "${shield_base}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[handle]) {
                                    console.warn(`Skipped item: shield handle component "${handle}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    const item = getItem({components, quality, equip_slot: "off-hand", item_type: "EQUIPPABLE"});
                                    storage_item_list.push({item_key: item.getInventoryKey(), count: save_data.player_storage.inventory[key].count, quality: quality});
                                }
                            } else if(internal) { //armor
                                if(!item_templates[internal]){
                                    console.warn(`Skipped item: internal armor component "${internal}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[external]) {
                                    console.warn(`Skipped item: external armor component "${external}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    let equip_slot = getArmorSlot(internal);
                                    if(!equip_slot) {
                                        return;
                                    }
                                    const item = getItem({components, quality, equip_slot: getArmorSlot(internal), item_type: "EQUIPPABLE"});
                                    storage_item_list.push({item_key: item.getInventoryKey(), count: save_data.player_storage.inventory[key].count, quality: quality});
                                }
                            } else {
                                console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} seems to refer to non-existing item type!`);
                            }
                        } else if(quality) { //no comps but quality (clothing / artifact?)
                            const item_id = get_component_name(id);
                            storage_item_list.push({item_id: item_id, count: save_data.player_storage.inventory[key].count, quality: quality});
                        } else {
                            console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} is incorrect!`);
                        }
                    } //storage didn't exist before everything became stackable, so no need to check the other case
                }); //add all loaded items to list

                player_storage.addToInventory(storage_item_list); // and then to storage inventory
            }
        }

        set_loading_screen_progress("Meowing at your cat");

        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            Object.keys(save_data.dialogues).forEach(function(dialogue_key) {
                const key = npc_key_mapping[dialogue_key];
                if(key) {
                    const npc = NPCRegistry.get(key);
                    const dialogue = npc.getDialogueComponent();
                    const dialogue_availability = npc.getDialogueAvailability();

                    write_availability_status(dialogue_availability, save_data.dialogues[dialogue_key]);
                    
                    
                    if(save_data.dialogues[dialogue_key].textlines) {  
                        Object.keys(save_data.dialogues[dialogue_key].textlines).forEach(textline_key => {
                            if(dialogue.textlines[textline_key]) {
                                const textline_availability = dialogue.textlines[textline_key].getAvailabilityComponent();
                                write_availability_status(textline_availability, save_data["dialogues"][dialogue_key]["textlines"][textline_key]);
                            } else {
                                console.warn(`Textline "${textline_key}" in npc "${dialogue_key}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            }
                        });
                    }
                    if(save_data.dialogues[dialogue_key].actions) {  
                        Object.keys(save_data.dialogues[dialogue_key].actions).forEach(action_key => {
                            if(dialogue.actions[action_key]) {

                                const action_availability = dialogue.actions[action_key].getAvailabilityComponent();
                                write_availability_status(action_availability, save_data["dialogues"][dialogue_key]["actions"][action_key]);

                                dialogue.actions[action_key].setCurrentProgress(save_data.dialogues[dialogue_key].actions[action_key]["accumulated_progress"]);
                                dialogue.actions[action_key].setCompletionCount(save_data.dialogues[dialogue_key].actions[action_key]["completion_count"]);

                            } else {
                                console.warn(`Textline "${action_key}" in npc "${dialogue_key}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            }
                        });
                    }
                }
            });

            Object.keys(save_data.traders).forEach(function(trader_key) { 
                const key = npc_key_mapping[trader_key];
                if(key) {
                    const npc = NPCRegistry.get(key);
                    if(npc?.tags?.trader) {
                        const trader = npc.getTraderComponent();
                        const trader_availability = npc.getTraderAvailability();
                        
                        write_availability_status(trader_availability, save_data.traders[trader_key]);
                        if(trader_key === "suspicious trader") {
                            trader_availability.setStatus({is_unlocked: true, is_locked: false, is_finished: false});
                        }
                        
                        let trader_item_list = [];

                        if(save_data.traders[trader_key].inventory) {
                            Object.keys(save_data.traders[trader_key].inventory).forEach(function(key){
                                if(is_JSON(key)) {
                                    let {id, components, quality} = JSON.parse(key);
                                    if(id && !quality) { 
                                        //id is just a key of item_templates
                                        //if it's present, item is "simple" (no components)
                                        //and if it has no quality, it's something non-equippable and not a component

                                        const mapped_item = get_item_mapping(id);
                                        id = mapped_item.item_id;

                                        if(item_templates[id]) {
                                            const new_item_key = item_templates[id].getInventoryKey();
                                            trader_item_list.push({item_key: new_item_key, count: Math.round(mapped_item.item_count * save_data.traders[trader_key].inventory[key].count), quality: quality});
                                        } else {
                                            console.warn(`Inventory item "${key}" from save on version "${save_data["game version"]} couldn't be found!`);
                                            any_warnings = true;
                                            return;
                                        }
                                    } else if(components) {

                                        Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                        const {head, handle, shield_base, internal, external} = components;

                                        if(head) { //weapon
                                            if(!item_templates[head]){
                                                console.warn(`Skipped item: weapon head component "${head}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else if(!item_templates[handle]) {
                                                console.warn(`Skipped item: weapon handle component "${handle}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else {
                                                const item = getItem({components, quality, equip_slot: "weapon", item_type: "EQUIPPABLE"});
                                                trader_item_list.push({item_key: item.getInventoryKey(), count: save_data.traders[trader_key].inventory[key].count, quality});
                                            }
                                        } else if(shield_base){ //shield
                                            if(!item_templates[shield_base]){
                                                console.warn(`Skipped item: shield base component "${shield_base}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else if(!item_templates[handle]) {
                                                console.warn(`Skipped item: shield handle component "${handle}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else {
                                                const item = getItem({components, quality, equip_slot: "off-hand", item_type: "EQUIPPABLE"});
                                                trader_item_list.push({item_key: item.getInventoryKey(), count: save_data.traders[trader_key].inventory[key].count, quality});
                                            }
                                        } else if(internal) { //armor
                                            if(!item_templates[internal]){
                                                console.warn(`Skipped item: internal armor component "${internal}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else if(!item_templates[external]) {
                                                console.warn(`Skipped item: external armor component "${external}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else {
                                                if(!getArmorSlot(internal)) {
                                                    return;
                                                }

                                                const item = getItem({components, quality, equip_slot: getArmorSlot(internal), item_type: "EQUIPPABLE"});
                                                trader_item_list.push({item_key: item.getInventoryKey(), count: save_data.traders[trader_key].inventory[key].count, quality});
                                            }
                                        } else {
                                            console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} seems to refer to non-existing item type!`);
                                        }
                                    } else if(quality) { //no comps but quality (clothing / artifact?)
                                        const item_id = get_component_name(id);
                                        trader_item_list.push({item_id: item_id, count: save_data.traders[trader_key].inventory[key].count, quality});
                                    } else {
                                        console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} is incorrect!`);
                                    }
                                    
                                } else { //compatibility for saves before v0.4.4
                                    if(Array.isArray(save_data.traders[trader_key].inventory[key])) { //is a list of unstackable (equippable or book) item, needs to be added 1 by 1
                                        for(let i = 0; i < save_data.traders[trader_key].inventory[key].length; i++) {
                                            if(save_data.traders[trader_key].inventory[key][i].item_type === "EQUIPPABLE"){
                                                if(save_data.traders[trader_key].inventory[key][i].equip_slot === "weapon") {
                                                    const {quality} = save_data.traders[trader_key].inventory[key][i];
                                                    let components;
                                                    if(save_data.traders[trader_key].inventory[key][i].components) {
                                                        components = save_data.traders[trader_key].inventory[key][i].components
                                                    } else {
                                                        const {head, handle} = save_data.traders[trader_key].inventory[key][i];
                                                        components = {head, handle};
                                                    }

                                                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                                    if(!item_templates[components.head]){
                                                        console.warn(`Skipped item: weapon head component "${components.head}" couldn't be found!`);
                                                        any_warnings = true;
                                                    } else if(!item_templates[components.handle]) {
                                                        console.warn(`Skipped item: weapon handle component "${components.handle}" couldn't be found!`);
                                                        any_warnings = true;
                                                    } else {
                                                        const item = getItem({components, item_type: "EQUIPPABLE", equip_slot: "weapon"});
                                                        trader_item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                                    }
                                                } else if(save_data.traders[trader_key].inventory[key][i].equip_slot === "off-hand") {
                                                    
                                                    const {quality} = save_data.traders[trader_key].inventory[key][i];
                                                    let components;
                                                    if(save_data.traders[trader_key].inventory[key][i].components) {
                                                        components = save_data.traders[trader_key].inventory[key][i].components
                                                    } else {
                                                        const {shield_base, handle} = save_data.traders[trader_key].inventory[key][i];
                                                        components = {shield_base, handle};
                                                    }

                                                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                                    if(!item_templates[components.shield_base]){
                                                        console.warn(`Skipped item: shield base component "${components.shield_base}" couldn't be found!`);
                                                        any_warnings = true;
                                                    } else if(!item_templates[components.handle]) {
                                                        console.warn(`Skipped item: shield handle "${components.handle}" couldn't be found!`);
                                                        any_warnings = true;
                                                    } else {
                                                        //trader_item_list.push({item_key: key, count: 1, quality: quality*100});
                                                        const item = getItem({components, item_type: "EQUIPPABLE", equip_slot: "off-hand"});
                                                        trader_item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                                    }
                                                } else { //armor
                                                    const {quality} = save_data.traders[trader_key].inventory[key][i];
                                                    if(save_data.traders[trader_key].inventory[key][i].components && save_data.traders[trader_key].inventory[key][i].components.internal.includes(" [component]")) {
                                                        //compatibility for armors from before v0.4.3
                                                        const item = getItem({...item_templates[key]});
                                                        trader_item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                                    } else if(save_data.traders[trader_key].inventory[key][i].components) {
                                                        let components = save_data.traders[trader_key].inventory[key][i].components;

                                                        Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                                        if(!item_templates[components.internal]){
                                                            console.warn(`Skipped item: internal armor component "${components.internal}" couldn't be found!`);
                                                            any_warnings = true;
                                                        } else if(components.external && !item_templates[components.external]) {
                                                            console.warn(`Skipped item: external armor component "${components.external}" couldn't be found!`);
                                                            any_warnings = true;
                                                        } else {
                                                            //trader_item_list.push({item_key: key, count: 1, quality: quality*100});
                                                            const item = getItem({components, item_type: "EQUIPPABLE", equip_slot: "armor"});
                                                            trader_item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                                        }
                                                    } else { //no components, so clothing? not sure, it's old stuff
                                                        trader_item_list.push({item_id: key, count: 1, quality: quality*100});
                                                    }
                                                }
                                            } else {
                                                console.warn(`Skipped item, no such item type as "${0}" could be found`)
                                                any_warnings = true;
                                            }
                                        }
                                    } else {
                                        save_data.traders[trader_key].inventory[key].item.value = item_templates[key].value;
                                        if(item_templates[key].item_type === "EQUIPPABLE") {
                                            save_data.traders[trader_key].inventory[key].item.equip_effect = item_templates[key].equip_effect;
                                        } else if(item_templates[key].item_type === "USABLE") {
                                            save_data.traders[trader_key].inventory[key].item.use_effect = item_templates[key].use_effect;
                                        }
                                        trader_item_list.push({item_id: key, count: save_data.traders[trader_key].inventory[key].count});
                                    }
                                }
                            });
                        }

                        trader.last_refresh = save_data.traders[trader_key].last_refresh ?? -1;
                        trader.emptyInventory();
                        trader.addToInventory(trader_item_list);
                    }
                }
            });
        } else {
            Object.keys(save_data.npcs).forEach(npc_key => {

                const npc = NPCRegistry.get(npc_key);

                if(!npc) {
                    console.warn(`Could not find npc "${npc_key}"`);
                    any_warnings = true;
                    return;
                }
                //dialogue - textline, action, unlock status of all 3
                //trader - inventory, unlock status
                //inventory

                //const npc_availability = npc.getAvailabilityComponent();
                //const dialogue_availability = npc.getDialogueAvailability();
                //const trader_availability = npc.getTraderAvailability();
                
                const dialogue = npc.getDialogueComponent();
                const trader = npc.getTraderComponent();

                //write_availability_status(npc_availability, save_data["npcs"][npc_key]);
                //write_availability_status(dialogue_availability, save_data["npcs"][npc_key]["dialogue"]);
                //write_availability_status(trader_availability, save_data["npcs"][npc_key]["trader"]);

                Object.keys(save_data["npcs"][npc_key]["dialogue"]["textlines"]).forEach(textline_key => {
                    if(!dialogue.textlines[textline_key]) {
                        console.warn(`Could not find textline "${textline_key}" of npc "${npc_key}"`);
                        any_warnings = true;
                        return;
                    }
                    //const textline_availability = dialogue.textlines[textline_key].getAvailabilityComponent();
                    //write_availability_status(textline_availability, save_data["npcs"][npc_key]["dialogue"]["textlines"][textline_key]);
                });

                Object.keys(save_data["npcs"][npc_key]["dialogue"]["actions"]).forEach(action_key => {
                    if(!dialogue.actions[action_key]) {
                        console.warn(`Could not find dialogue action "${action_key}" of npc "${npc_key}"`);
                        any_warnings = true;
                        return;
                    }
                    //const action_availability = dialogue.actions[action_key].getAvailabilityComponent();
                    //write_availability_status(action_availability, save_data["npcs"][npc_key]["dialogue"]["actions"][action_key]);

                    dialogue.actions[action_key].setCurrentProgress(save_data["npcs"][npc_key]["dialogue"]["actions"][action_key]["accumulated_progress"]);
                    dialogue.actions[action_key].setCompletionCount(save_data["npcs"][npc_key]["dialogue"]["actions"][action_key]["completion_count"]);
                });

                if(npc.tags.trader) {
                    trader.last_refresh = save_data["npcs"][npc_key]["trader"]["last_refresh"] ?? -1;
                    //trader.emptyInventory();
                }
            });
        }

        if(is_a_older_than_b(save_data["game version"], "v0.5.1")) {
            //compatibility for some dialogues
            process_rewards({
                rewards: new Rewards({
                    textlines: [{dialogue: "village elder", lines: ["crab rumors"]}]
                }),
                inform_overall: false,
            });

            if(NPCRegistry.get("villageGuard").getDialogueComponent().textlines["hello"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        flags: ["is_guard_met"],
                        textlines: [
                            {dialogue: "village elder", lines: ["about guard"]},
                            {dialogue: "old craftsman", lines: ["about guard"]},
                            {dialogue: "village millers", lines: ["about guard"]},
                        ],
                    }),
                    inform_overall: false,
                });
            }

            if(NPCRegistry.get("villageGuard").getDialogueComponent().textlines["wide"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        textlines: [{dialogue: "village guard", lines: ["hi", "tips 2", "serious", "teach more"]}]
                    }),
                    inform_overall: false,
                });
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.5.2")) {
            //dealt with boars but didn't yet start task to deal with ants -> unlock additional line for winter, that explains that more work will be available after winter ends
            let supervisor = NPCRegistry.get("farmSupervisor").getDialogueComponent();
            if(supervisor.textlines["defeated boars"].isFinished() && !supervisor.textlines["troubled"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        textlines: [{dialogue: "farm supervisor", lines: ["troubled unavailable"]}]
                    }),
                    inform_overall: false,
                });
            }
            const elder = NPCRegistry.get("villageElder").getDialogueComponent();
            if(elder.textlines["money"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        textlines: [{dialogue: "village elder", lines: ["other work"]}]
                    }),
                    inform_overall: false,
                });
            }

            if(elder.textlines["cleared cave"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        locks: {
                            textlines: {"village elder": ["leave for materials"]}
                        }
                    }),
                    inform_overall: false,
                });
            }
        }

        set_loading_screen_progress("Hiding rats in your walls");

        Object.keys(save_data.locations || {}).forEach(function(key) {
            if(locations[key]) {
                if(save_data.locations[key].is_unlocked) {
                    locations[key].setUnlocked();
                }

                if(save_data.locations[key].is_finished) {
                    locations[key].setFinished();
                }

                if("parent_location" in locations[key]) { // if combat zone
                    locations[key].enemy_groups_killed = save_data?.locations[key]?.enemy_groups_killed || 0;

                    if(is_a_older_than_b(save_data["game version"], "v0.4.6")) { //compatibility patch for pre-rep and/or pre-rewrite of rewards with required clear count
                        if(locations[key].rewards_with_clear_requirement) {
                            //process rewards with clear req, as these won't be checked on further clears
                            for(let i = 0; i < locations[key].rewards_with_clear_requirement.length; i++) {
                                if(locations[key].enemy_groups_killed == locations[key].enemy_count * locations[key].rewards_with_clear_requirement[i].required_clear_count)
                                {
                                    //always do it if there was enough or more than enough clears
                                    process_rewards({
                                                        rewards: locations[key].rewards_with_clear_requirement[i], source_type: "location", 
                                                        source_name: locations[key].name, is_first_clear: false, source_id: locations[key].id,
                                                        is_from_loading: true
                                                    });
                                }
                            }
                        }
                    } else {
                        if(locations[key].rewards_with_clear_requirement) {
                            //process rewards with clear req, as these won't be checked on further clears
                            for(let i = 0; i < locations[key].rewards_with_clear_requirement.length; i++) {
                                if(locations[key].enemy_groups_killed >= locations[key].enemy_count * locations[key].rewards_with_clear_requirement[i].required_clear_count)
                                {
                                    //always do it if there was enough or more than enough clears
                                    process_rewards({
                                                        rewards: locations[key].rewards_with_clear_requirement[i], source_type: "location", 
                                                        source_name: locations[key].name, is_first_clear: false, source_id: locations[key].id, 
                                                        only_unlocks: true, is_from_loading: true
                                                    });
                                }
                            }
                        }
                    }

                    if(locations[key].first_reward && locations[key].enemy_groups_killed >= locations[key].enemy_count) {
                        //process first clear reward, as it won't be checked on further clears
                        process_rewards({
                            rewards: locations[key].first_reward, 
                            source_type: "location",
                            is_first_clear: true, 
                            source_id: location.id,
                            is_from_loading: true,
                            only_unlocks: true,
                        });
                    }
                }


                if(is_a_older_than_b(save_data["game version"], "v0.6")) {
                    //unlock activities
                    if(save_data.locations[key].unlocked_activities) {
                        for(let i = 0; i < save_data.locations[key].unlocked_activities.length; i++) {
                            if(!locations[key].activities[save_data.locations[key].unlocked_activities[i]]) {
                                continue;
                            }
                            if(save_data.locations[key].unlocked_activities[i] === "plowing the fields") { //old compatibility patch
                                locations[key].activities["fieldwork"].setUnlocked();
                            } else {
                                locations[key].activities[save_data.locations[key].unlocked_activities[i]].setUnlocked();
                            }
                        }
                    }

                    if(save_data.locations[key].actions) {
                        Object.keys(save_data.locations[key].actions).forEach(action_key => {
                            if(save_data.locations[key].actions[action_key].is_unlocked) {
                                locations[key].actions[action_key].setUnlocked();
                                if(locations[key].actions[action_key].keep_progress && save_data.locations[key].actions[action_key].accumulated_progress) {
                                    locations[key].actions[action_key].accumulated_progress = save_data.locations[key].actions[action_key].accumulated_progress;
                                }
                                if(locations[key].actions[action_key].repeatable) {
                                    locations[key].actions[action_key].completion_count = save_data.locations[key].actions[action_key].completion_count || 0;
                                }
                            }

                            if(save_data.locations[key].actions[action_key].is_finished) {
                                locations[key].actions[action_key].setFinished();
                            }

                        });
                    }
                } else {
                    if(save_data.locations[key].actions) {
                        Object.keys(save_data.locations[key].actions).forEach(action_key => {
                            if(locations[key].actions[action_key].isUnlocked()) {
                                if(locations[key].actions[action_key].keep_progress && save_data.locations[key].actions[action_key].accumulated_progress) {
                                    locations[key].actions[action_key].accumulated_progress = save_data.locations[key].actions[action_key].accumulated_progress;
                                }
                                if(locations[key].actions[action_key].repeatable) {
                                    locations[key].actions[action_key].completion_count = save_data.locations[key].actions[action_key].completion_count || 0;
                                }
                            }
                        });
                    }
                }

                if(save_data.locations[key].housing_unlocked) {
                    if(!Object.keys(locations[key].housing).length) {
                        console.warn(`Location "${locations[key].name}" was saved as having a bed unlocked, but it no longer has this mechanic and was skipped!`);
                        any_warnings = true;
                    } else {
                        locations[key].housing.setUnlocked();
                        if(save_data.locations[key].is_unlocked) { //if location itself is unlocked
                            unlocked_beds[key] = true;
                        }
                    }
                } else if(locations[key].housing?.isUnlocked()){ 
                    unlocked_beds[key] = true;
                }

                if(save_data.locations[key].crafting_unlocked) {
                    if(!Object.keys(locations[key].crafting).length) {
                        console.warn(`Location "${locations[key].name}" was saved as having a crafting unlocked, but it no longer has this mechanic and was skipped!`);
                        any_warnings = true;
                    } else {
                        locations[key].crafting.setUnlocked();
                    }
                }
                

            } else {
                console.warn(`Location "${key}" couldn't be found!`);
                any_warnings = true;
                return;
            }
        }); //load for locations their unlocked status and their killcounts

        if(is_a_older_than_b(save_data["game version"], "v0.5")) {
            //unlock status was swapped from local activity to global activity, so a need for this
            if(locations["Nearby cave"].activities["climbing"].isUnlocked()) {
                activities["climbing"].setUnlocked();
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.5.1.4")) {
            //lake camp was fused with lake beach
            if(save_data.locations["Lake camp"]?.is_unlocked) {
                locations["Lake beach"].housing.setUnlocked();

                if(save_data["current location"] === "Lake camp") {
                    save_data["current location"] = "Lake beach";
                }
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.5.1.11")) {
            if(locations["Lake beach"].actions["create lake camp"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        crafting: ["Lake beach"],
                    }), 
                    inform_overall: false
                });
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.5.1.5")) {
            if(last_location_with_bed === "Lake camp") {
                last_location_with_bed = "Lake beach";
            }

            if(locations["Lake beach"].actions["create lake camp"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        housing: ["Lake beach"],
                    }), 
                    inform_overall: false
                });
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.4.6.7")) {
            locations["Town square"].getAvailabilityComponent().setStatus({is_unlocked: false});
            if(save_data["current location"] === "Town square") {
                save_data["current location"] = "Village";
            }
            //tiny lock and location swap as it was accidentally unlocked in 4.6.0 - 4.6.6
        }
        
        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            Object.keys(save_data.activities).forEach(activity_key => {
                if(activities[activity_key]) {
                    activities[activity_key].getAvailabilityComponent().setStatus({is_unlocked: save_data.activities[activity_key].is_unlocked || false});
                } else if(activity_key === "plowing the fields") { //old compatibility patch
                    activities["fieldwork"].getAvailabilityComponent().setStatus({is_unlocked: save_data.activities[activity_key].is_unlocked || false});
                } else {
                    console.warn(`Activity "${activity_key}" couldn't be found!`);
                    any_warnings = true;
                }
            });
        }
        
        if(is_a_older_than_b(save_data["game version"], "v0.5")) {
            //save from before v0.5: 
            // - split sold count equally between traders
            // - add an "Old shovel"
            const loot_count = {};
            const divisor = Object.keys(market_region_mapping).length;
            Object.keys(save_data.loot_sold_count).forEach(loot_key => {
                const count = save_data.loot_sold_count[loot_key];
                Object.keys(market_region_mapping).forEach(region_key => {
                    if(!loot_count[region_key]) {
                        loot_count[region_key] = {};
                    }
                    
                    loot_count[region_key][loot_key] = [{sold: 0, recovered: 0}];
                    loot_count[region_key][loot_key][0].sold = Math.floor(count.sold/divisor);
                    loot_count[region_key][loot_key][0].recovered = Math.floor(count.recovered/divisor);
                });
            });
            set_loot_sold_count(loot_count);
            
            if(NPCRegistry.get("oldCraftsman").getDialogueComponent().textlines["learn"].isFinished()) {
                character.addToInventory([{item_id: "Old shovel"}]);
            }
        } else if(is_a_older_than_b(save_data["game version"], "v0.5.0.22") && is_a_older_than_b("v0.5", save_data["game version"])) {
            //save between 0.5 and trickle rate fix
            const loot_count = {};
            
            Object.keys(save_data.loot_sold_count).forEach(region_key => {
                loot_count[region_key] = {};
                Object.keys(save_data.loot_sold_count[region_key]).forEach(trade_key => {
                    loot_count[region_key][trade_key] = [];
                    for(let i = 0; i < save_data.loot_sold_count[region_key][trade_key].length; i++) {
                        if(save_data.loot_sold_count[region_key][trade_key][i].sold > capped_at) {
                            console.warn(`Encountered a large sold count (${save_data.loot_sold_count[region_key][trade_key][i].sold}) of a trade group "${trade_key}" at tier ${i}. Due to the save being from a game version where a certain bug`
                                    + ` could make these values keep growing by themselves, it was reduced to ${capped_at}, and it's recovered_count was lowered proportionally.`);

                            const ratio = save_data.loot_sold_count[region_key][trade_key][i].recovered/save_data.loot_sold_count[region_key][trade_key][i].sold;
                            save_data.loot_sold_count[region_key][trade_key][i].sold = capped_at;
                            save_data.loot_sold_count[region_key][trade_key][i].recovered = capped_at*ratio;
                        }

                        loot_count[region_key][trade_key].push({sold: save_data.loot_sold_count[region_key][trade_key][i].sold, recovered: save_data.loot_sold_count[region_key][trade_key][i].recovered});
                    }
                });
            });

            set_loot_sold_count(loot_count);
        } else {
            //set it normally
            set_loot_sold_count(save_data.loot_sold_count || {});
        }

        //load active effects if save is not from before their rework
        if(compare_game_version(save_data["game version"], "v0.4.4") >= 0){
            Object.keys(save_data.active_effects).forEach(function(effect) {
                active_effects[effect] =  new ActiveEffect({...effect_templates[effect], duration: save_data.active_effects[effect].duration});
            });
            character.addActiveEffectBonus(active_effects);
        }

        set_loading_screen_progress("Hiding from the vet");

        if(save_data.character.hp_to_full == null || save_data.character.hp_to_full >= full_stats.max_health) {
            full_stats.health = 1;
        } else {
            full_stats.health = full_stats.max_health - save_data.character.hp_to_full;
        }
        
        //if missing hp is null (save got corrupted) or its more than max_health, set health to minimum allowed (which is 1)
        //otherwise just do simple substraction
        //then same with stamina below
        if(save_data.character.stamina_to_full == null || save_data.character.stamina_to_full >= full_stats.max_stamina) {
            full_stats.stamina = 0;
        } else {
            full_stats.stamina = full_stats.max_stamina - save_data.character.stamina_to_full;
        }

        set_loading_screen_progress("Hiding rats in your walls (again!)");

        if(save_data["enemy_killcount"]) {
            Object.keys(save_data["enemy_killcount"]).forEach(enemy_name => {
                enemy_killcount[enemy_name] = save_data["enemy_killcount"][enemy_name];
                create_new_bestiary_entry(enemy_name);
            });
        }

        set_loading_screen_progress("Looking for things that can be done tomorrow instead");

        if(save_data["quests"]) {
            Object.keys(save_data["quests"]).forEach(quest => {

                if(save_data["quests"][quest].is_finished) {
                    //finished => all tasks are also finished, don't care about their specifics
                    for(let i = 0; i < quests[quest].quest_tasks.length; i++) {
                        quests[quest].quest_tasks[i].setFinished();
                    }
                    questManager.startQuest({quest_id: quest, should_inform: false});
                    questManager.finishQuest({quest_id: quest, should_inform: false, only_unlocks: true, is_from_loading: true});

                } else if(save_data["quests"][quest].is_active) {
                    questManager.startQuest({quest_id: quest, should_inform: false});
                    //active => at least 1 task is unfinished and its specifics matter
                    for(let i = 0; i < save_data["quests"][quest].task_status.length-1; i++) {
                        //set all but last to finished
                        questManager.finishQuestTask({quest_id: quest, task_index: i, only_unlocks: true, skip_warning: true, skip_message: true, is_from_loading: true});
                    }

                    //set progress of the first unfinished task
                    const unfinished_index = save_data["quests"][quest].task_status.length-1;
                    const first_unfinished_task = save_data["quests"][quest].task_status[unfinished_index].progress;


                    Object.keys(first_unfinished_task || {}).forEach(task_group => {
                        if(!quests[quest].quest_tasks[unfinished_index].task_condition[task_group]) {
                            console.warn(`Skipped loading progress for quest "${quest}", no such task group as "${task_group}" was present.`);
                            any_warnings = true;
                            return;
                        }
                        Object.keys(first_unfinished_task[task_group]).forEach(task_type =>{
                            if(!quests[quest].quest_tasks[unfinished_index].task_condition[task_group][task_type]) {
                                console.warn(`Skipped loading progress for quest "${quest}", no such task type as "${task_type}" was present.`);
                                any_warnings = true;
                                return;
                            }
                            Object.keys(first_unfinished_task[task_group][task_type]).forEach(task_target_id => {
                                if(!quests[quest].quest_tasks[unfinished_index].task_condition[task_group][task_type][task_target_id]) {
                                    console.warn(`Skipped loading progress for quest "${quest}", no such task target as "${task_target_id}" was present.`);
                                    any_warnings = true;
                                    return;
                                }
                                quests[quest].quest_tasks[unfinished_index].task_condition[task_group][task_type][task_target_id].current = first_unfinished_task[task_group][task_type][task_target_id].current;
                            });
                        });
                    });
                    if(!quests[quest].is_hidden) {
                        update_displayed_quest(quest);
                    }
                }
            });
        }

        //save from before quests, need to manually setup story quests
        if(is_a_older_than_b(save_data["game version"], "v0.5.0")){
            
            let elder = NPCRegistry.get("villageElder").getDialogueComponent();
            let puppy = NPCRegistry.get("suspiciousMan").getDialogueComponent();
            //memory line
            questManager.startQuest({quest_id: "Lost memory", should_inform: false});
            if(elder.textlines["what happened"].isFinished()) {
                questManager.finishQuestTask({quest_id: "Lost memory", task_index: 0, skip_message: true});

                if(elder.textlines["need to"].isFinished()) {
                    questManager.finishQuestTask({quest_id: "Lost memory", task_index: 1, skip_message: true});

                    if(elder.textlines["cleared cave"].isFinished()) {
                        questManager.finishQuestTask({quest_id: "Lost memory", task_index: 2, skip_message: true});
                        if(puppy.textlines["defeated"].isFinished()) {
                            questManager.finishQuestTask({quest_id: "Lost memory", task_index: 3, skip_message: true});
                        }
                    }
                }
            }

            //rat saga line
            if(locations["Suspicious wall"].isFinished()) {
                questManager.startQuest({quest_id: "The Infinite Rat Saga", should_inform: false});

                if(locations["Mysterious gate"].enemy_groups_killed >= locations["Mysterious gate"].enemy_count) {
                    questManager.finishQuestTask({quest_id: "The Infinite Rat Saga", task_index: 0, skip_message: true});

                    if(locations["Nearby cave"].actions["open the gate"].isFinished()) {
                        questManager.finishQuestTask({quest_id: "The Infinite Rat Saga", task_index: 1, skip_message: true});

                        if(locations["Writhing tunnel"].enemy_groups_killed >= locations["Writhing tunnel"].enemy_count) {
                            questManager.finishQuestTask({quest_id: "The Infinite Rat Saga", task_index: 2, skip_message: true});
                        }
                    }
                }
            }

            
            //slums line
            if(puppy.textlines["gang"].isFinished()) {
                questManager.startQuest({quest_id: "Light in the darkness", should_inform: false});
                questManager.finishQuestTask({quest_id: "Light in the darkness", task_index: 0, skip_message: true});

                if(locations["Gang hideout"].isFinished()) {
                    questManager.finishQuestTask({quest_id: "Light in the darkness", task_index: 1, skip_message: true});
                }
            }

            let supervisor = NPCRegistry.get("farmSupervisor").getDialogueComponent();

            //town farm quest
            if(supervisor.textlines["fight0"].isFinished() || supervisor.textlines["fight"].isFinished()) {
                questManager.startQuest({quest_id: "Ploughs to swords", should_inform: false});

                if(supervisor.textlines["fight"].isFinished()) {
                    questManager.finishQuestTask({quest_id: "Ploughs to swords", task_index: 0, skip_message: true});
                    
                    if(supervisor.textlines["defeated boars"].isFinished()) {
                        questManager.finishQuestTask({quest_id: "Ploughs to swords", task_index: 1, skip_message: true});
                    }
                }
            }
        }

        //repeated because "fight" textline was originally not included, causing issues
        if(is_a_older_than_b(save_data["game version"], "v0.5.0.7") && is_a_older_than_b("v0.5.0", save_data["game version"])){ 
            let supervisor = NPCRegistry.get("farmSupervisor").getDialogueComponent();
             if(supervisor.textlines["fight0"].isFinished() || supervisor.textlines["fight"].isFinished()) {
                questManager.startQuest({quest_id: "Ploughs to swords", should_inform: false});

                if(supervisor.textlines["fight"].isFinished()) {
                    questManager.finishQuestTask({quest_id: "Ploughs to swords", task_index: 0, skip_message: true});
                    
                    if(supervisor.textlines["defeated boars"].isFinished()) {
                        questManager.finishQuestTask({quest_id: "Ploughs to swords", task_index: 1, skip_message: true});
                    }
                }
            }
        }

        //continuation for compatibility
        let supervisor = NPCRegistry.get("farmSupervisor").getDialogueComponent();
        if(supervisor.textlines["defeated boars"].getAvailabilityComponent().getStatus().is_finished) {
            supervisor.textlines["troubled"].setUnlocked();
        }
        
        set_loading_screen_progress("Mixing catnip with more catnip");

        if(save_data["recipes"]) {
            Object.keys(save_data["recipes"]).forEach(category => {
                Object.keys(save_data["recipes"][category]).forEach(subcategory => {
                    Object.keys(save_data["recipes"][category][subcategory]).forEach(recipe_id => {
                        if(!recipes[category][subcategory][recipe_id]) {
                            if(is_a_older_than_b(save_data["game version"], "v0.5.0")){
                                if(
                                    (
                                        category === "crafting" 
                                        && subcategory === "items" 
                                        && (recipes["butchering"]["items"][recipe_id] || recipes["woodworking"]["items"][recipe_id])
                                    )
                                    || recipe_id === "Shield base" 
                                    || recipe_id === "Shield handle"
                                ) {
                                    //don't warn as they were moved to different category
                                    return;
                                }
                            }

                            console.warn(`Could not find recipe "${category}"->"${subcategory}"->"${recipe_id}". It might have been removed.`);
                            any_warnings = true;
                            return;
                        }
                        if(save_data["recipes"][category][subcategory][recipe_id].is_unlocked) {
                            recipes[category][subcategory][recipe_id].setUnlocked();
                        }
                        if(save_data["recipes"][category][subcategory][recipe_id].is_finished) {
                            recipes[category][subcategory][recipe_id].setFinished();
                        }
                    });
                });
            });
        }

        Object.keys(save_data.pending_rewards || {}).forEach(key => {
            prepare_delayed_rewards({
                delayed_rewards: {id: save_data.pending_rewards[key].id, delay: save_data.pending_rewards[key].delay}, 
                ...save_data.pending_rewards[key].source
            });
        });
        

        set_loading_screen_progress("Doing some finishing pats");

        if(save_data.favourite_locations) {
            Object.keys(save_data.favourite_locations).forEach(location_key => {
                if(locations[location_key]) {
                    if(!locations[location_key]?.housing?.isUnlocked()) { 
                        //tiny little check that's not even worth including a version comparison in it
                        //adds location to favs only if it is not an unlocked housing
                        favourite_locations[location_key] = true;
                    }
                } else {
                    console.warn(`Saved favourite locations included "${location_key}", which is not a valid location id`);
                    any_warnings = true;
                }
            });
        }

        if(save_data.skill_list_state) {
            Object.keys(save_data.skill_list_state).forEach(index => {
                if (skill_list.childElementCount > 0 && save_data.skill_list_state[index]) {
                    skill_list.children[index].classList.add("skill_category_expanded");
                }
            })
        }

        add_all_achievement_bonuses();
        update_displayed_achievements();

        character.updateStatsAndDisplay();
        update_displayed_character_inventory();

        update_all_displayed_skills_xp_gain();

        update_displayed_health();
        //load current health
        
        update_displayed_effects();
        
        create_displayed_crafting_recipes();
        change_location({location_id: save_data["current location"], skip_travel_time: true, do_quest_events: false, skip_combat: true});

        //temperature and background are location dependent so display settings are loaded after location is set
        game_options.use_uncivilised_temperature_scale = save_data.options?.use_uncivilised_temperature_scale;
        option_use_uncivilised_temperature_scale(game_options.use_uncivilised_temperature_scale);

        game_options.change_background_color = save_data.options?.change_background_color;
        option_change_background_color(game_options.change_background_color);

        game_options.do_dynamic_loot_message = save_data.options?.do_dynamic_loot_message;
        option_do_dynamic_loot_message(game_options.do_dynamic_loot_message);

        //set activity if any saved
        if(save_data.current_activity) {
            //search for it in location from save_data
            const activity_id = save_data.current_activity.activity_id;
            if(typeof activity_id !== "undefined" && current_location.activities[activity_id] && activities[current_location.activities[activity_id].activity_name]) {
                
                start_activity(activity_id);
                if(activities[current_location.activities[activity_id].activity_name].type === "JOB") {
                    current_activity.earnings = save_data.current_activity.earnings * ((is_from_before_eco_rework == 1)*10 || 1);
                    document.getElementById("action_end_earnings").innerText = `(earnings: ${format_money(current_activity.earnings)})`;
                } else if(activities[current_location.activities[activity_id].activity_name].type === "GATHERING") {
                    //current_activity.gathered_materials = save_data.current_activity.gathered_materials || {};
                    //pretty sure this was used only for logging purposes, but let's just leave it commented out instead of deleting
                }

                current_activity.gathering_time = save_data.current_activity.gathering_time;
                
            } else {
                console.warn(`Couldn't find saved activity "${activity_id}"! It might have been removed`);
                any_warnings = true;
            }
        }

        if(save_data.is_sleeping) {
            start_sleeping();
        }
        if(save_data.is_reading) {
            start_reading(save_data.is_reading);
        }

        if(any_warnings) {
            set_loading_screen_warnings_warning();
        }

        update_displayed_time();
        set_loading_screen_versions(save_data["game version"]);
    } catch(error) {
        set_loading_screen_versions(save_data["game version"]);
        throw error;
    }
} 

/**
 * called from index.html;
 * loads game from file by resetting everything that needs to be reset and then calling main loading method with same parameter;
 * @param {String} save_string 
 */
function load_from_file(save_string) {
    try{
        if(is_on_dev()) {
            localStorage.setItem(dev_save_key, from_base64(save_string));
        } else {
            localStorage.setItem(save_key, from_base64(save_string));
        }        
        window.location.reload(false);
    } catch (error) {
        console.error("Something went wrong on preparing to load from file!");
        console.error(error);
    }
} 

/**
 * loads the game from localStorage
 * it's called when page is refreshed, so there's no need for it to reset anything
 */
function load_from_localstorage() {
    try{
        if(is_on_dev()) {
            if(localStorage.getItem(dev_save_key)){
                load(JSON.parse(localStorage.getItem(dev_save_key)));
                log_message("Loaded dev save. If you want to use save from live version, import it through options panel or manually");
            } else {
                //no need to check if it should import or do a fresh start (in case it's a result of hard reset), as that's already handled elsewhere
                load(JSON.parse(localStorage.getItem(save_key)));
                log_message("Dev save was not found. Loaded live version save.");
            }
        } else {
            load(JSON.parse(localStorage.getItem(save_key)));
        }
    } catch(error) {
        is_loading_error = true;
        set_loading_screen_progress("Something went wrong 😭");
        set_loading_screen_errors_warning();
        console.error("Something went wrong on loading from localStorage!");
        console.error(error);
    }
}

function load_backup() {
    try{
        if(is_on_dev()) {
            if(localStorage.getItem(dev_backup_key)){
                localStorage.setItem(dev_save_key, localStorage.getItem(dev_backup_key));
                window.location.reload(false);
            } else {
                console.log("Can't load backup as there is none yet.");
                log_message("Can't load backup as there is none yet.");
            }
        } else {
            if(localStorage.getItem(backup_key)){
                localStorage.setItem(save_key, localStorage.getItem(backup_key));
                window.location.reload(false);
            } else {
                console.log("Can't load backup as there is none yet.")
                log_message("Can't load backup as there is none yet.");
            }
        }
    } catch(error) {
        console.error("Something went wrong on loading from localStorage!");
        console.error(error);
    }
}

function load_other_release_save() {
    try{
        if(is_on_dev()) {
            if(localStorage.getItem(save_key)){
                localStorage.setItem(dev_save_key, localStorage.getItem(save_key));
                window.location.reload(false);
            } else {
                console.log("There are no saves on the other release.")
                log_message("There are no saves on the other release.");
            }
        } else {
            if(localStorage.getItem(dev_save_key)){
                localStorage.setItem(save_key, localStorage.getItem(dev_save_key));
                window.location.reload(false);
            } else {
                console.log("There are no saves on the other release.");
                log_message("There are no saves on the other release.");
            }
        }
    } catch(error) {
        console.error("Something went wrong on loading from localStorage!");
        console.error(error);
    }
}

function hard_reset() {
    let confirmation = prompt(`This will erase all your progress and you will have to start from the very beginning. If you are sure this is what you want, type "reset" below`);

    if(confirmation === "reset" || confirmation === `"reset"`) {
        if(is_on_dev()) {
            localStorage.removeItem(dev_save_key);
            localStorage.setItem("skip_live_import", "true");
        } else {
            localStorage.removeItem(save_key);
        }
        window.location.reload();
        return false;
    } else {
        console.log("Hard reset was cancelled.");
    }
}

//update game time
function update_timer(time_in_minutes) {
    const was_night = is_night(current_game_time);
    current_game_time.goUp(time_in_minutes || (is_sleeping ? config.time_speedup_when_sleeping : 1));

    //character.updateStatsAndDisplay(); //done every second, probably only used for day-night cycle at this point
    const daynight_change = was_night !== is_night(current_game_time);
    if(daynight_change) {
        character.updateStatsAndDisplay();
    }
    
    update_displayed_time();
    tick_delayed_rewards(time_in_minutes);
}

function progress_time({value = 0, source}) {
    update_timer(value);

    update_effect_durations({time_in_minutes: value, is_sleep: is_sleeping, is_travel: source==="travel"});
}

/**
 * 
 * @param {Object} param0
 * @param {String} param0.source skipped -> assume it's normal game ticks
 */
function update_effect_durations({time_in_minutes = 1, is_travel}) {
    let were_stats_updated = false;
    Object.keys(active_effects).forEach(key => {
        if(!is_travel || is_travel && active_effects[key].affected_by_travel) {

            if(time_in_minutes == 1 && is_sleeping && active_effects[key].tags.debuff) {
                time_in_minutes = config.time_speedup_when_sleeping;
            }

            active_effects[key].duration-= time_in_minutes;
            if(active_effects[key].duration <= 0) {
                //duration ended - remove effect
                delete active_effects[key];
                character.addActiveEffectBonus(active_effects);
                character.updateStatsAndDisplay();
                were_stats_updated = true; //only for use later, as skipping update in here would be bad
            }
        }
    });

    return were_stats_updated;
}

function update() {
    setTimeout(() => {
        end_date = Date.now();
        //basically when previous tick ends, used for timer smoothing

        time_variance_accumulator += ((end_date - start_date) - 1000/tickrate);
        //duration of previous tick, minus time it was supposed to take
        //important to keep it between setting end_date and start_date, so they are 2 completely separate values

        start_date = Date.now();
        /*
        basically when current tick starts
        so before this assignment, start_date is when previous tick started
        and end_date is when previous_tick ended
        */

        let were_stats_updated = false;
        const prev_day = current_game_time.day;
        update_timer();

        if(start_date - last_rewarded_export > config.time_between_export_rewards) {
            document.getElementById("save_to_file_button").classList.add("export_button_with_reward");
        } else {
            document.getElementById("save_to_file_button").classList.remove("export_button_with_reward");
        }

        update_export_button_tooltip(start_date - last_rewarded_export, config.time_between_export_rewards);

        const curr_day = current_game_time.day;
        if(curr_day > prev_day) {
            recover_item_prices(config.trade_price_recovery_flat, config.trade_price_recovery_ratio);
            trickle_market_saturations(config.market_saturation_trickle_rate);
            if(is_in_trade()) {
                //update displayed prices due to recovery
                update_displayed_character_inventory({is_trade: true});
                update_displayed_trader_inventory();
            }
        }

        //update effect durations and displays;
        were_stats_updated = were_stats_updated || update_effect_durations({time_in_minutes: 1});
        update_displayed_effect_durations();
        update_displayed_effects();

        const new_temperature = get_current_temperature_smoothed();

        if(!current_location.is_under_roof) {
            //not under roof, background animations can happen
            if(is_raining()) {
                if(rain_counter >= time_until_wet) {
                //been in rain long enough, add wet even if present
                    add_active_effect("Wet",30);
                } else {
                    //haven't been in rain long enough, increase the counter

                    if(new_temperature < 0)
                        //snowing, doesn't soak the player as much the rain
                        rain_counter += 0.25
                    else 
                        rain_counter++;
                }

                if(!was_raining && game_options.do_background_animations) {

                    window.removeEventListener("resize", start_stars_animation);

                    if(new_temperature >= 0) {
                        window.addEventListener("resize", start_rain_animation);
                        window.removeEventListener("resize", start_snow_animation);
                        start_rain_animation();
                    } else {
                        window.addEventListener("resize", start_snow_animation);
                        window.removeEventListener("resize", start_rain_animation);
                        start_snow_animation();
                    }
                }

                was_raining = true && game_options.do_background_animations;
            } else {
                //not raining

                if(rain_counter > 0) {
                    //not in rain -> reduce rain counter
                    rain_counter--;
                }
                was_raining = false;

                //not in rain -> sky visible
                if(!was_starry && is_night()) {

                    if(game_options.do_background_animations) {
                        window.addEventListener("resize", start_stars_animation);
                        window.removeEventListener("resize", start_snow_animation);
                        window.removeEventListener("resize", start_rain_animation);
                        start_stars_animation();
                    }
                    was_starry = true && game_options.do_background_animations;
                } else if(was_starry && !is_night()) {
                    stop_background_animation();
                    window.removeEventListener("resize", start_stars_animation);
                }
            }

            if(game_options.change_background_color) {
                set_light_based_background_color(true);
            }
            
        } else {
            //under roof
            if(was_raining || was_starry) {
                //was animation - stop doing that
                stop_background_animation();
                window.removeEventListener("resize", start_stars_animation);
                window.removeEventListener("resize", start_snow_animation);
                window.removeEventListener("resize", start_rain_animation);
            }
            was_raining = false;
            was_starry = false;
            if(game_options.change_background_color) {
                set_light_based_background_color(false);
            }
        }

        //temperature changed => update stats if needed, update display
        if(current_temperature !== new_temperature) {
            if(!were_stats_updated) {
                character.updateStatsAndDisplay();
            }

            update_displayed_temperature();
        }
        
        current_temperature = new_temperature;

        //add cold status if applicable
        let was_effect_added = false;
        for(let i = cold_status_temperatures.length - 1; i >= 0; i--) {
            if(current_temperature + character.getColdTolerance() <= cold_status_temperatures[i]) {
                if((active_effects["Wet"] && cold_status_counters[i] >= time_until_cold_when_wet) || (cold_status_counters[i] >= time_until_cold)) {
                    if(was_effect_added) {
                        continue;
                    }
                    add_active_effect(cold_status_effects[i],60);
                } else {
                    cold_status_counters[i]++;
                }

                add_xp_to_skill({skill: skills["Cold resistance"], xp_to_add: 0.2});
            } else {
                if(cold_status_counters[i] > 0) {
                    cold_status_counters[i]--;
                }
            }
        }

        if("parent_location" in current_location){ //if it's a combat zone

            //use consumables if their longest effect ran out
            //remove them from list if there are no more in inventory
            Object.keys(favourite_consumables).forEach(item_id => {
                const inv_key = item_templates[item_id].getInventoryKey();
                if(!character.getItems()[inv_key]) {
                    //if out of item, remove it from auto-consume
                    remove_consumable_from_favourites(item_id);
                    return;
                }

                const effects = item_templates[item_id].effects.sort((a,b) => {
                    if(game_options.auto_use_when_longest_runs_out) {
                        return b.duration-a.duration;
                    } else {
                        return a.duration-b.duration;
                    }
                });

                //if effect not active, use item and return
                if(!active_effects[effects[0].effect]) {
                    use_item(inv_key);
                    //use will call 'remove item' which will call 'remove consumable from favs', so nothing more to do here
                    return;
                }
            });


            //go through location's types, check if any of them apply active effects, if so then add them
            for(let i = 0; i < current_location.types.length; i++) {
                const effect_key = current_location.types[i].type;
                const stage = current_location.types[i].stage;
                if(location_types[effect_key].stages[stage].applied_effects) {
                    for(let j = 0; j < location_types[effect_key].stages[stage].applied_effects.length; j++) {
                        add_active_effect(location_types[effect_key].stages[stage].applied_effects[j].effect, location_types[effect_key].stages[stage].applied_effects[j].duration);
                    }
                }
            }

            add_xp_to_skill({skill: skills["Breathing"], xp_to_add: 0.1});
        } else { //everything other than combat
            if(is_sleeping) {
                do_sleeping();
                add_xp_to_skill({skill: skills["Sleeping"], xp_to_add: current_location.housing?.sleeping_xp_per_tick});
            }
            else {
                if(is_resting) {
                    do_resting();
                }
                if(is_reading) {
                    do_reading();
                }
            } 

            if(selected_stance.id !== current_stance.id) {
                change_stance({stance_id: selected_stance.id});
            }

            if(current_activity) { //in activity

                //if effects: add them
                if(current_activity.applied_effects) {
                    for(let i = 0; i < current_activity.applied_effects.length; i++) {
                        add_active_effect(current_activity.applied_effects[i].effect, current_activity.applied_effects[i].duration);
                    }
                }

                if(activities[current_activity.activity_name].type === "TRAINING") {
                    add_xp_to_skill({skill: skills["Breathing"], xp_to_add: 0.5});
                } else {
                    add_xp_to_skill({skill: skills["Breathing"], xp_to_add: 0.1});
                }

                //ticks are varied for gathering activities, 1 second for most other activities
                current_activity.gathering_time += 1;

                if(!current_activity.xp_given_per_working_period) {
                    add_xp_to_activity_skills();
                }

                if(current_activity.gathering_time >= current_activity.gathering_time_needed) { 
                    const {gathering_time_needed, gained_resources, quality_range} = current_activity.getActivityEfficiency();
                    const items = [];

                    //add xp
                    if(current_activity.xp_given_per_working_period) {
                        add_xp_to_activity_skills();
                    }

                    //add resource drops (if defined)
                    if (gained_resources) {
                        for(let resource of gained_resources) {
                            if(Math.random() > (1-resource.chance)) {
                                const count = random_range(resource.count[0], resource.count[1]);
                                const quality = quality_range ? Math.round(random_range(quality_range[0], quality_range[1]) / 4) * 4 : null;

                                items.push({item_id: resource.name, quality: quality, count: count});


                                game_stats.gathered_materials[resource.name] = (game_stats.gathered_materials[resource.name] || 0) + count;
                                current_activity.gathered_materials[resource.name] = (current_activity.gathered_materials[resource.name] || 0) + count;
                            }
                        }

                        if(items.length > 0) {
                            process_current_loot({loot_list: items});
                            character.addToInventory(items);
                        }

                        update_gathering_tooltip(current_activity);
                    }

                    //if job: payment
                    if (activities[current_activity.activity_name].type === "JOB") {
                        current_activity.earnings += current_activity.get_payment();
                    }

                    current_activity.gathering_time = 0;
                    current_activity.gathering_time_needed = gathering_time_needed;
                }

                update_displayed_ongoing_activity(current_activity);

                if(!can_work(current_activity)) {
                    end_activity();
                }
                
            } else {
                //no current activity

                add_xp_to_skill({skill: skills["Breathing"], xp_to_add: 0.1});
                const divs = document.getElementsByClassName("activity_div");
                //go through all displayed activities, if they are of proper type check if they are available and if there's a change, modify their display
                for(let i = 0; i < divs.length; i++) {
                    const activity = current_location.activities[divs[i].getAttribute("data-activity")];

                    if(activities[activity.activity_name].type === "JOB" || activities[activity.activity_name].type === "TRAINING") {
                        if(can_work(activity)) {
                            divs[i].classList.remove("activity_unavailable");
                            divs[i].classList.add("start_activity");
                            divs[i].setAttribute("onclick", "start_activity(this.getAttribute('data-activity'));");
                        } else {
                            divs[i].classList.remove("start_activity");
                            divs[i].classList.add("activity_unavailable");
                        }
                        
                    }
                }
            }

            let sounds = current_location.getBackgroundNoises();
            if(sounds.length > 0){
                if(Math.random() < 1/600) {
                    log_message(`"${sounds[Math.floor(Math.random()*sounds.length)]}"`, "background");
                }
            }
            if (current_activity && Math.random() < 1/100) {
                sounds = activities[current_activity.activity_name].getBackgroundNoises();
                if(sounds.length > 0){
                    log_message(`"${sounds[Math.floor(Math.random()*sounds.length)]}"`, "background");
                }
            }
        }

        let health_to_add = 0;
        let health_to_subtract = 0
        //health regen
        if(full_stats.health_regeneration_flat) {
            health_to_add += full_stats.health_regeneration_flat;
        }
        if(full_stats.health_regeneration_percent) {
            health_to_add += full_stats.max_health * full_stats.health_regeneration_percent/100;
        }
        //health loss
        if(full_stats.health_loss_flat) {
            health_to_subtract -= full_stats.health_loss_flat;
        }
        if(full_stats.health_loss_percent) {
            health_to_subtract += full_stats.max_health * full_stats.health_loss_percent/100;
        }

        update_health({ammount_to_restore: health_to_add, ammount_to_loose: health_to_subtract});

        //stamina regen
        if(full_stats.stamina_regeneration_flat) {
            full_stats.stamina += full_stats.stamina_regeneration_flat;
        }
        if(full_stats.stamina_regeneration_percent) {
            full_stats.stamina += full_stats.max_stamina * full_stats.stamina_regeneration_percent/100;
        }
        //mana regen
        if(full_stats.mana_regeneration_flat) {
            full_stats.mana += full_stats.mana_regeneration_flat
        }
        if(full_stats.mana_regeneration_percent) {
            full_stats.mana += full_stats.max_mana * full_stats.mana_regeneration_percent/100;
        }

        if(full_stats.stamina > full_stats.max_stamina) {
            full_stats.stamina = full_stats.max_stamina
        } else if(full_stats.stamina < 0) {
            full_stats.stamina = 0;
        }

        if(full_stats.stamina_regeneration_flat || full_stats.stamina_regeneration_percent) {
            update_displayed_stamina();
        }
        
        save_counter += 1;
        if(save_counter >= save_period*tickrate) {
            save_counter = 0;
            if(is_on_dev()) {
                save_to_localStorage({key: dev_save_key});
            } else {
                save_to_localStorage({key: save_key});
            }
            console.log("Auto-saved the game!");
        } //save in regular intervals, irl time independent from tickrate

        backup_counter += 1;
        if(backup_counter >= backup_period*tickrate) {
            backup_counter = 0;
            let saved_at;
            if(is_on_dev()) {
                saved_at = save_to_localStorage({key: dev_backup_key});
            } else {
                saved_at = save_to_localStorage({key: backup_key});
            }

            if(saved_at) {
                update_backup_load_button(saved_at);
            }
            console.log("Created an automatic backup!");
        }

        if(!is_sleeping && current_location && current_location.light_level === "normal" && is_night()) {
            add_xp_to_skill({skill: skills["Night vision"], xp_to_add: 1});
        }

        //add xp to proper skills based on location types
        if(current_location) {
            const skills = current_location.gained_skills;
            let leveled = false;
            for(let i = 0; i < skills?.length; i++) {
                leveled = add_xp_to_skill({skill: current_location.gained_skills[i].skill, xp_to_add: current_location.gained_skills[i].xp}) || leveled;
            }
            if(leveled){
                update_displayed_location_types(current_location);
            }
        }

        //limiting maximum adjustment, to avoid any absurd results;
        if(time_variance_accumulator <= 100/tickrate && time_variance_accumulator >= -100/tickrate) {
            time_adjustment = time_variance_accumulator;
        }
        else {
            if(time_variance_accumulator > 100/tickrate) {
                time_adjustment = 100/tickrate;
            }
            else {
                if(time_variance_accumulator < -100/tickrate) {
                    time_adjustment = -100/tickrate;
                }
            }
        }

        game_stats.total_playtime += 1/tickrate;
        update();
    }, 1000/tickrate - time_adjustment);
    //uses time_adjustment based on time_variance_accumulator for more precise overall stabilization
    //(instead of only stabilizing relative to previous tick, it stabilizes relative to sum of deviations)
    //probably completely unnecessary lol, but hey, it sounds cool
}

function run() {
    if(typeof current_location === "undefined") {
        change_location({location_id: "Village", skip_travel_time: true});
    } 

    if(current_location.tags.combat_zone) {
        start_combat();
    }
    
    update_displayed_health();
    if(config.do_hero_creation) {
        fill_character_bio();
    }
        
    start_date = Date.now();
    update();

    if(game_options.change_background_color) {
        set_light_based_background_color(!current_location.is_under_roof);
    }
}

window.equip_item = character_equip_item;
window.unequip_item = character_unequip_item;

window.change_location = change_location;
window.reload_normal_location = reload_normal_location;
window.handleLocationIconClick = handle_location_icon_click;
window.remove_location_from_favourites = remove_location_from_favourites;

window.start_dialogue = start_dialogue;
window.end_dialogue = end_dialogue;
window.start_textline = start_textline;

window.remove_fast_travel_choice = remove_fast_travel_choice;

window.start_activity = start_activity;
window.end_activity = end_activity;

window.start_game_action = start_game_action;
window.end_game_action = end_game_action;

window.start_sleeping = start_sleeping;
window.end_sleeping = end_sleeping;

window.start_reading = start_reading;
window.end_reading = end_reading;

window.start_trade = start_trade;
window.exit_trade = exit_trade;
window.add_to_buying_list = add_to_buying_list;
window.remove_from_buying_list = remove_from_buying_list;
window.add_to_selling_list = add_to_selling_list;
window.remove_from_selling_list = remove_from_selling_list;
window.cancel_trade = cancel_trade;
window.accept_trade = accept_trade;
window.is_in_trade = is_in_trade;
window.update_displayed_total_price = update_displayed_total_price;

window.open_storage = open_storage;
window.exit_storage = close_storage;
window.move_item_to_storage = move_item_to_storage;
window.remove_item_from_storage = remove_item_from_storage;
window.is_storage_open = is_storage_open;

window.format_money = format_money;
window.get_character_money = character.getOwnedMoney.bind(character);

window.use_item = use_item;
window.change_consumable_favourite_status = change_consumable_favourite_status;
window.change_item_favourite_status = change_item_favourite_status;
window.update_fav_display = update_fav_display;

window.sort_displayed_inventory = sort_displayed_inventory;
window.update_displayed_character_inventory = update_displayed_character_inventory;
window.update_displayed_trader_inventory = update_displayed_trader_inventory;
window.update_displayed_storage_inventory = update_displayed_storage_inventory;

window.sort_displayed_skills = sort_displayed_skills;

window.change_stance = change_stance;
window.fav_stance = fav_stance;

window.openCraftingWindow = open_crafting_window;
window.closeCraftingWindow = close_crafting_window;
window.switchCraftingRecipesPage = switch_crafting_recipes_page;
window.switchCraftingRecipesSubpage = switch_crafting_recipes_subpage;
window.useRecipe = use_recipe;
window.updateDisplayedComponentChoice = update_displayed_component_choice;
window.updateDisplayedMaterialChoice = update_displayed_material_choice;
window.updateRecipeTooltip = update_recipe_tooltip;

window.remove_from_content_stack = remove_from_content_stack;

window.option_uniform_textsize = option_uniform_textsize;
window.option_bed_return = option_bed_return;
window.option_combat_autoswitch = option_combat_autoswitch;
window.option_remember_filters = option_remember_filters;
window.option_use_uncivilised_temperature_scale = option_use_uncivilised_temperature_scale;
window.option_do_background_animations = option_do_background_animations;
window.option_change_background_color = option_change_background_color;
window.option_skip_play_button = option_skip_play_button;
window.option_mofu_mofu_mode = option_mofu_mofu_mode;
window.option_do_enemy_onhit_animations = option_do_enemy_onhit_animations;
window.option_expo_threshold = option_expo_threshold;
window.option_hide_max_level_skills = option_hide_max_level_skills;
window.option_use_text_outlines_for_tooltips = option_use_text_outlines_for_tooltips;
window.option_use_text_outlines_for_bars = option_use_text_outlines_for_bars;
window.option_do_dynamic_loot_message = option_do_dynamic_loot_message;

window.change_completed_quest_visibility = change_completed_quest_visibility;

window.getDate = get_date;

window.isOnDev = is_on_dev;

window.saveProgress = save_progress;
window.save_to_file = save_to_file;
window.load_progress = load_from_file;
window.loadBackup = load_backup;
window.importOtherReleaseSave = load_other_release_save;
window.hardReset = hard_reset;
window.get_game_version = get_game_version;

window.process_hovered_notificationable = process_hovered_notificationable;

window.run = run;

//Verify_Game_Objects();

//speed multiplier for dev mode, not saved
let game_speed = 1;

function set_game_speed(multiplier) {
    const allowed = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
    //tickrate later divides some 
    if(!allowed.includes(multiplier)) {
        console.error(`Speed must be one of ${allowed.join(", ")}.`);
        return game_speed;
    }
    if(multiplier >= 200) {
        console.warn('Too high game speed might cause issues, as well as make combat behave a lot differently than it would normally.');
    }
    game_speed = multiplier;
    //tickrate from config, so function sets speed relative to it and not to previous speed
    tickrate = config.tickrate * game_speed;

    //an action already running holds its own interval, which has to be re-armed to be affected by speed change
    rearm_game_action_interval();
    return game_speed;
}

/**
 * development console, can be enabled in config.js
 * exposes a bunch of useful functions to browser console
 *
 *     add_active_effect("Coffee", 1800)
 *     give({items: [{item: "Iron sword", quality: 120}], money: 50000}) //can use any valid reward argument
 *     goto("Slums")
 *     set_speed(100)
 */
function enable_dev_console() {
    const list = (registry) => Object.keys(registry).sort();
    const dataViewer = new DataViewer();

    const real_add_active_effect = add_active_effect;

    const helpers = {
        //duration is in in-game minutes, like every duration in content
        add_active_effect: (effect_key, duration = 600) => {
            if(!effect_templates[effect_key]) {
                console.error(`No such effect as "${effect_key}". Try list_effects().`);
                return;
            }
            real_add_active_effect(effect_key, duration);
            return `${effect_key} for ${duration} minutes`;
        },

        give: (rewards) => {
            process_rewards({rewards, source_type: "dev console", source_name: "dev console"});
            return Object.keys(rewards);
        },

        /*
            adds all buff-type effects at once, selecting strongest possible effect for mutually exclusive ones,
            and skipping the rest;
            returns applied and skipped effects
        */
        add_best_effects: (duration = 1800) => {
            if(typeof duration !== "number" || !(duration > 0)) {
                console.error(`Duration has to be a positive number of in-game minutes, got "${duration}".`);
                return;
            }

            const buffs = Object.keys(effect_templates).filter(key => effect_templates[key].tags?.buff);
            const applied = [];
            const skipped = [];
            buffs.sort().forEach(key => {
                real_add_active_effect(key, duration);
                (active_effects[key] ? applied : skipped).push(key);
            });

            return skipped.length
                ? {applied, held_back_by_a_stronger_effect: skipped}
                : applied;
        },
        add_money: (amount) => { add_money_to_character(amount); return character.money; },
        add_xp: (amount) => { add_xp_to_character(amount); return character.xp.current_level; },
        add_skill_xp: (skill, amount) => {
            if(!skills[skill]) {
                console.error(`No such skill as "${skill}". Try list_skills().`);
                return;
            }
            add_xp_to_skill({skill: skills[skill], xp_to_add: amount});
            return skills[skill].current_level;
        },

        //goes to specified location, unlocks it if needed
        go_to: (location_name) => {
            if(!locations[location_name]) {
                console.error(`No such location as "${location_name}". Try list_locations().`);
                return;
            }
            unlock_location({location: locations[location_name], skip_message: true});
            change_location({location_id: location_name});
            return location_name;
        },

        set_flag: (flag, value = true) => {
            if(!(flag in global_flags)) {
                console.error(`No such flag as "${flag}". Known: ${list(global_flags).join(", ")}`);
                return;
            }
            global_flags[flag] = value;
            return `${flag} = ${value}`;
        },

        simulate_combat: ({use_hero, fighter_locations}) => {
            if(current_location.tags.combat_zone) {
                change_location({location_id: current_location.parent_location.id});
                console.warn('Cannot simulate while another fight is happening - retreated from ongoing combat');
            }

            for(let i = 0; i < fighter_locations.length; i++) {
                if(!locations[fighter_locations[i]]) {
                    console.error('No such location as '+location[fighter_locations[i]]);
                    return;
                }
            }

            let attackers;
            let defenders;

            if(use_hero) {
                attackers = [character];
                defenders = locations[fighter_locations[0]].get_next_enemies();
            } else {
                attackers = locations[fighter_locations[0]].get_next_enemies();
                defenders = locations[fighter_locations[1]].get_next_enemies();
            }

            let combat_window = document.getElementById("combat_window");
            if(!combat_window) {
                combat_window = document.createElement("div");
                combat_window.id = "combat_window";

                const attacker_box = document.createElement("div");
                attacker_box.id = "attacker_box";
                const defender_box = document.createElement("div");
                defender_box.id = "defender_box";

                const exit_button = document.createElement("div");
                exit_button.id = "combat_window_exit";
                exit_button.innerText = translate("ui exit");

                exit_button.addEventListener("click", () => {
                    change_location({location_id: current_location.id});
                    combat_window.remove();
                });

                combat_window.append(attacker_box, defender_box, exit_button);
            }

            document.body.append(combat_window);
            
            current_combat = new Combat({
                attackers,
                defenders,
                attackers_ui_slot: combat_window.querySelector("#attacker_box"),
                defenders_ui_slot: combat_window.querySelector("#defender_box"),
                is_special_combat: true,
            });
            current_combat.start();
        },

        show_data_viewer: () => dataViewer.show_debug_window(),
        sort_data_viewer: (key) => dataViewer.sort(key),

        list_effects: () => list(effect_templates),
        list_items: () => list(item_templates),
        list_locations: () => list(locations),
        list_skills: () => list(skills),
        list_quests: () => list(quests),
        list_dialogues: () => list(dialogues),
        list_flags: () => list(global_flags),

        set_speed: (multiplier) => set_game_speed(multiplier),

        log_content_stack: () => console.log(content_stack),
    };

    Object.keys(helpers).forEach(name => { window[name] = helpers[name]; });

    console.log("Dev console is active. Available functions:\n");
    console.log(Object.keys(helpers).join("(),\n") + "()");
}

window.Verify_Game_Objects = Verify_Game_Objects;

set_loading_screen_progress("Waking up from a nyap...");

set_loading_screen_progress("Translating the meows");
await translationManager.init(language);
translationManager.translateUI(language);

//check if there's an existing save file, otherwise just do some initial setup
if(!is_on_dev() && save_key in localStorage || is_on_dev() && (dev_save_key in localStorage || !("skip_live_import" in localStorage) && save_key in localStorage )) {
    load_from_localstorage();
    character.updateStatsAndDisplay();
    update_displayed_xp_bonuses();
} else {
    set_loading_screen_versions();
    character.addToInventory([
                                //{item_id: "Cheap iron sword", quality: 50},
                                {item_id: "Cheap leather pants", quality: 40},
                                {item_id: "Stale bread", count: 5},
                            ]);

    add_xp_to_character(0);
    character.money = 102;
    update_displayed_money();
    character.updateStatsAndDisplay();

    update_displayed_stance_list(current_stance);
    change_stance({stance_id: "normal"});
    create_displayed_crafting_recipes();
    change_location({location_id: "Village", skip_travel_time: true});
    questManager.startQuest({quest_id: "Lost memory"});

    last_rewarded_export = Date.now() - 1000*60*60*16; //reduces timer by 16 hours, making first reward export appear in 4 hours from starting
}

if(!is_loading_error) {
    set_loading_screen_progress("Waiting for you to click 'PLAY'");
    hide_loading_text();
    show_play_button();
} else {
    hide_loading_text();
    set_play_button_text("Play...?");
    show_play_button();
}

play_button.addEventListener("click", hide_loading_screen);

if(!global_flags.is_hero_created && config.do_hero_creation) {
    characterCreator.fill_creation_panel();
    //run is triggered from confirming hero creation
} else {
    play_button.addEventListener("click", run);
    characterCreator.remove_creation_panel();
}

if(config.use_racial_bonuses) {
    character.addRaceBonus();
}

if(config.use_height_bonuses) {
    character.addHeightBonus();
}

function add_stuff_for_testing() {
    const items = [];
    for(let i = 1; i < 250; i++) {
        items.push({item_id: "Iron sword", quality:i});
        items.push({item_id: "Cheap iron sword", quality:i});
    }
    character.addToInventory(items);
}

function add_all_stuff_to_inventory(count = 10){
    Object.keys(item_templates).forEach(item => {
        character.addToInventory([
            {item_id: item, count: count},
        ]);
    })
}

function add_all_active_effects(duration){
    Object.keys(effect_templates).forEach(effect_key => {
        active_effects[effect_key] = new ActiveEffect({...effect_templates[effect_key], duration});
    });
    character.addActiveEffectBonus(active_effects);
    update_displayed_effects();
}

//character.addToInventory([{item_id: "Iron sword", count: 20, quality: 100}]);
//character.addToInventory([{item_id: "Iron sword", count: 20, quality: 120}]);
//character.addToInventory([{item_id: "Potion of sapping", count: 20}]);

//add_stuff_for_testing();
//add_all_stuff_to_inventory();
//add_all_active_effects(120);
//add_consumable_to_favourites("Stale bread");

update_displayed_equipment();
sort_displayed_inventory({sort_by: "name", target: "character"});

if (game_options.skip_play_button && !is_loading_error) {
    play_button.click();
}

if(is_on_dev()) {
    log_message("It looks like you are playing on the dev release. It is recommended to keep the developer console open (in Chrome/Firefox/Edge it's at F12 => 'Console' tab) in case of any errors/warnings appearing in there.", "notification");

    if(localStorage[dev_backup_key]) {
        update_backup_load_button(JSON.parse(localStorage[dev_backup_key]).saved_at);
    } else {
        update_backup_load_button();
    }

    if(localStorage[save_key]) {
        update_other_save_load_button(JSON.parse(localStorage[save_key]).saved_at || "", true);
    } else {
        update_other_save_load_button(null, true);
    }
} else {
    if(localStorage[backup_key]) {
        update_backup_load_button(JSON.parse(localStorage[backup_key]).saved_at);
    } else {
        update_backup_load_button();
    }

    if(localStorage[dev_save_key]) {
        update_other_save_load_button(JSON.parse(localStorage[dev_save_key]).saved_at || "");
    } else {
        update_other_save_load_button();
    }
}


//attach proper hitcounter, plus noindex for dev page
if(is_on_dev()) {
    insert_HTML(
        document.head,
        `<meta name="robots" content="noindex">`
    );
    insert_HTML(
        document.getElementById("bottom_panel_div"), 
        `<img id = "hits_counter" src="https://hitscounter.dev/api/hit?url=https%3A%2F%2Fmiktaew.github.io%2Fyet-another-idle-rpg-dev%2F&label=Visitors&color=%23084298&message=&style=flat&tz=UTC">`
    );
} else if(is_on_main()) {
    insert_HTML(
        document.getElementById("bottom_panel_div"), 
        `<img id = "hits_counter" src="https://hitscounter.dev/api/hit?url=https%3A%2F%2Fmiktaew.github.io%2Fyet-another-idle-rpg%2F&label=Visitors&color=%23084298&message=&style=flat&tz=UTC">`
    );
} else {
    insert_HTML(
        document.getElementById("bottom_panel_div"), 
        `<img id = "hits_counter" src="https://hitscounter.dev/api/hit?label=dummy+hit+counter&color=%23084298&message=&style=flat&tz=UTC">`
    );
}

if (config.enable_dev_mode) {
    const dataViewer = new DataViewer();
    enable_dev_console();
}

export { 
    current_combat,
    current_location,
    can_work, active_effects,
    enough_time_for_earnings, add_xp_to_skill,
    get_current_book,
    last_location_with_bed, last_combat_location,
    current_stance, selected_stance, change_stance, faved_stances, 
    game_options, global_flags,
    character_equip_item,
    unlocked_beds,
    favourite_consumables,
    remove_consumable_from_favourites,
    get_context,
    travel_times,
    language, languages,
    add_active_effect, add_xp_to_character,
    favourite_items, remove_item_from_favourites,
    run,
    tickrate,
    finish_combat_round, use_stamina,
    game_stats, 
    kill_target, kill_player,
    process_current_loot,
    flag_unlock_texts,
    remove_location_from_favourites,
    change_location, change_current_location,
    process_rewards,
    translate,
};
