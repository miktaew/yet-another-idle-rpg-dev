"use strict";

import LevelableComponent from "./components/levelable_component.js";
import { config } from "./config.js";
import { character } from "./data/character.js";
import { add_active_effect } from "./main.js";

let enemy_templates = {};
let enemy_killcount = {};
//enemy templates; locations create new enemies based on them

const enemy_sizes = {
    SMALL: "small",
    MEDIUM: "medium",
    LARGE: "large",
}

//tag: skill
const droprate_modifier_skills_for_tags = {
    "beast": "Butchering",
}

//tag: [skills], since some skills might be tag-specific and some might affect multiple tags
const enemy_tag_to_skill_mapping = {
    small: ["Pest killer"],
    large: ["Giant slayer"],
}

const tags_for_droprate_modifier_skills = {};
Object.keys(droprate_modifier_skills_for_tags).forEach(tag => {
    tags_for_droprate_modifier_skills[droprate_modifier_skills_for_tags[tag]] = tag;
});

//used for updating display of bestiary when item is first obtained; autofilled
const droplist = {};

class Enemy {

    #levelable;
    active_effects = {};

    constructor({
        name, 
        id,
        description, 
        xp_value = 1, 
        stats, 
        rank,
        loot_list = [], 
        size = "small",
        add_to_bestiary = true,
        tags = [],
        on_hit = (target, succeeded) => { },
        on_damaged = (attacker) => { },
        on_death = (attacker) => { },
    }) {
                    
        this.name = name;
        this.id = id;
        this.rank = rank; //only for the bestiary order; higher rank => higher in display
        this.description = description; //try to keep it short
        this.xp_value = xp_value;
        this.stats = stats;
        //only magic & defense can be 0 in stats, other things will cause issues
        this.stats.max_health = stats.health;
        this.loot_list = loot_list;
        this.tags = {};

        this.#levelable = new LevelableComponent(stats);

        if(tags.length) {
            for(let i = 0; i < tags.length; i++) {
                this.tags[tags[i]] = true;
            }
        } else if(Object.keys(tags).length) {
            Object.keys(tags).forEach(tag => {
                this.tags[tag] = true;
            })
        }

        this.tags[size] = true;

        this.add_to_bestiary = add_to_bestiary; //generally set it false only for SOME of challenges and keep true for everything else

        if(size !== enemy_sizes.SMALL && size !== enemy_sizes.MEDIUM && size !== enemy_sizes.LARGE) {
            throw new Error(`No such enemy size option as "${size}"!`);
        } else {
            this.size = size;
        }

        this.on_hit = on_hit;
        this.on_damaged = on_damaged;
        this.on_death = on_death;
        //try to limit the usage of those 3
    }

    init() {
        const levelable = this.getLevelableComponent();
        levelable.stats.full.attack_power = this.stats.attack;
        levelable.stats.full.attack_points = levelable.stats.full.dexterity * Math.sqrt(levelable.stats.full.intuition);
        levelable.stats.full.evasion_points = levelable.stats.full.agility * Math.sqrt(levelable.stats.full.intuition);
    }

    getLevelableComponent() {
        return this.#levelable;
    }

    getAttackSpeed() {
        return this.getLevelableComponent().getAttackSpeed();
    }

    getAttackPower() {
        return this.getLevelableComponent().getAttackPower();
    }

    getFullStats() {
        return this.getLevelableComponent().getFullStats();
    }

    isWearingArmor() {
        return false;
    }

    getEquipment() {
        return {};
    }

    /**
     * 
     * @param {*}
     * @returns [actual damage taken; Boolean if target should faint] 
     */
    takeDamage({damage_values, can_faint = true, unarmed_armor_penalty, defense_modifier = 0}) {

        //TODO: move this to levelable, only make a shortcut in Person?

        /*
        TODO:
                - damage types: "physical", "elemental", "magic"
                - each with it's own defense on equipment (and potentially spells)
                - damage elements (for elemental damage type)
                - resistance skills
        */

        let defense_expo = unarmed_armor_penalty ? config.unarmed_armor_penalty : 1;
        let defense_multi = unarmed_armor_penalty ? config.max_armor_penalty_multi : 1;

        const levelable = this.getLevelableComponent();
        let fainted;

        const base_def = (levelable.stats.full.defense + defense_modifier);

        const total_def = base_def < config.unarmed_penalty_cap_point? base_def**defense_expo : base_def*defense_multi;

        damage_values = damage_values.map(val => {
            if(val < 1) {
                return Math.max(Math.ceil(10*val)/10, 0);
            } else {
                return Math.ceil(10*Math.max(val - total_def, val*0.05, 1))/10;
            }
        });
        const damage_taken = damage_values.reduce((a,b)=>a+b);
        levelable.stats.full.health -= damage_taken;
    
        if(levelable.stats.full.health <= 0 && can_faint) {
            fainted = true;
            levelable.stats.full.health = 0;
        } else {
            fainted = false;
        }
    
        return {damage_taken, fainted};
    }

    get_loot({drop_chance_modifier = 1} = {}) {
        // goes through items and calculates drops
        // result is in form [{item: Item, count: item_count}, {...}, {...}]
        let loot = [];
        let item;
        
        for (let i = 0; i < this.loot_list.length; i++) {
            item = this.loot_list[i];
            if (enemy_killcount[this.name] % Math.round(1/item.chance) == 0 //bad luck mitigation - guaranteed drop every nth kill
                || item.chance * this.get_droprate_modifier(drop_chance_modifier) >= Math.random()    // checks if it should drop
            ) {
            
                let item_count = 1;
                if("count" in item) {
                    item_count = Math.round(Math.random() * (item["count"]["max"] - item["count"]["min"]) + item["count"]["min"]);
                    // calculates how much drops (from range min-max, both inclusive)
                }
                loot.push({item_id: item.item_name, "count": item_count });
            }
        }

        return loot;
    }

    /**
     * does kinda nothing nowadays, used to be more important, but leaving it in case some more things impacting droprate are added
     * @param {*} drop_chance_modifier 
     * @returns 
     */
    get_droprate_modifier(drop_chance_modifier = 1) {
        let droprate_modifier = 1 * drop_chance_modifier;

        Object.keys(this.tags).forEach(tag => {
            if(droprate_modifier_skills_for_tags[tag]) {
                droprate_modifier *= character.getTotalSkillCoefficient({ skill_id: droprate_modifier_skills_for_tags[tag], scaling_type: "multiplicative" });
            }
        });

        return droprate_modifier;
    }

    hasShield() {
        return false; // ¯\_(ツ)_/¯
    }
    getBlockStrength() {
        return 0;
    }

//atk/spd/hit/ddg/def/attack_count?

    addActiveEffectBonus(active_effects) {
        const levelable = this.getLevelableComponent();

        //method copies from hero class
        //enemies don't have stats split by category, or update stats method, so the calculations will be simpler and less accurate
        //leaving the changed/removed lines from hero for reference/comparison in case we decide to 
        //TODO merge them into a single method in the stathaver / levelable / other class?

        levelable.stats.flat.active_effects = {};
        levelable.stats.multiplier.active_effects = {};
        //levelable.bonus_skill_levels.flat.active_effects = {};
        //levelable.xp_bonuses.multiplier.active_effects = {};

        Object.keys(active_effects).forEach(effect_key => {
            let multiplier = 1;

            //let effects = this.getEffectWithBonuses(active_effects[effect_key]);
            let effects = active_effects[effect_key];
            for(const [key, value] of Object.entries(effects.stats)) {
                if(value.flat) {
                    levelable.stats.flat.active_effects[key] = (levelable.stats.flat.active_effects[key] || 0) + value.flat*multiplier;
                }

                if(value.multiplier) {
                    levelable.stats.multiplier.active_effects[key] = (levelable.stats.multiplier.active_effects[key] || 1) * value.multiplier*multiplier;
                }

            }
            //for(const [key, value] of Object.entries(effects.bonus_skill_levels)) {
            //    levelable.bonus_skill_levels.flat.active_effects[key] = (levelable.bonus_skill_levels.flat.active_effects[key] || 0) + value;
            //}
            //for(const [key, value] of Object.entries(effects.xp_multipliers)) {
            //    levelable.xp_bonuses.multiplier.active_effects[key] = (levelable.xp_bonuses.multiplier.active_effects[key] || 1) * value;
            //}
        });

        //TODO update stats -> full = (base + flat.active_eff) *multiplier. active_eff
        this.#updateStats();
    }

    #updateStats() {
        const levelable = this.getLevelableComponent();
        //const equipment = this.getEquipment();
        //const skills_needing_update = {};
        const missing_health = Math.max((levelable.stats.full["max_health"] - levelable.stats.full["health"]), 0) || 0;   
        const missing_stamina = Math.max((levelable.stats.full["max_stamina"] - levelable.stats.full["stamina"]), 0) || 0;   
        const missing_mana = Math.max((levelable.stats.full["max_mana"] - levelable.stats.full["mana"]), 0) || 0;   
        //to avoid fully restoring all whenever this function is called

        //Object.keys(levelable.bonus_skill_levels.full).forEach(bonus_target => {
        //    if(bonus_target.includes("category_")) {
        //        return;
        //        //this does not get calculated separately as it will instead be included individually for each skill
        //    }
            
        //    const category = "category_"+skills[bonus_target].category;
        //    levelable.bonus_skill_levels.full[bonus_target] = 
        //            (levelable.bonus_skill_levels.flat.equipment[bonus_target] || 0) 
        //            + (levelable.bonus_skill_levels.flat.active_effects[bonus_target] || 0) 
        //            + (levelable.bonus_skill_levels.flat.skills[bonus_target] || 0)
        //            + (levelable.bonus_skill_levels.flat.equipment[category] || 0) 
        //            + (levelable.bonus_skill_levels.flat.active_effects[category] || 0) 
        //            + (levelable.bonus_skill_levels.flat.skills[category] || 0);
            
        //    const bonus = levelable.bonus_skill_levels.full[bonus_target];

        //    if(bonus != 0){
        //        this.updateDisplayedSkillLevel(skills[bonus_target]);
        //    }        
        //});

        //this.addAllSkillLevelBonus();
        //this.addAllStanceBonus();

        Object.keys(levelable.stats.full).forEach(stat => {
            let stat_sum = 0;
            let stat_mult = 1;

            //if(stat === "block_chance") {
            //    stat_sum = config.base_block_chance + Math.round(this.getTotalLevelBonus("Shield blocking") * 10000)/10000;
            //} else if(stat === "attack_points") {
            //    stat_sum = Math.sqrt(levelable.stats.full.intuition) * levelable.stats.full.dexterity * this.getTotalSkillCoefficient({scaling_type: "multiplicative", skill_id:"Combat"});
            //} else if(stat === "evasion_points") {
            //    stat_sum = levelable.stats.full.agility * Math.sqrt(levelable.stats.full.intuition) * this.getTotalSkillCoefficient({scaling_type: "multiplicative", skill_id:"Evasion"});
            //} else {
                //just sum all flats
                Object.values(levelable.stats.flat).forEach(piece => {
                    stat_sum += (piece[stat] || 0);
                });
            //}

            Object.values(levelable.stats.multiplier).forEach(piece => {
                stat_mult *= (piece[stat] || 1);
            });

            levelable.stats.full[stat] = (levelable.base_stats[stat] + stat_sum) * stat_mult;

            levelable.stats.total_flat[stat] =  levelable.base_stats[stat] + stat_sum;
            levelable.stats.total_multiplier[stat] = stat_mult || 1;

            if(stat === "health") {
                levelable.stats.full.health = Math.max(0, levelable.stats.full["max_health"] - missing_health);
            } else if(stat === "stamina") {
                levelable.stats.full.stamina = Math.max(0, levelable.stats.full["max_stamina"] - missing_stamina);
            } else if(stat === "mana") {
                levelable.stats.full.mana = Math.max(0, levelable.stats.full["max_mana"] - missing_mana);
            }
        });

        
        //if(equipment.weapon != null) { 
        //    //has weapon
        //    levelable.stats.full.attack_power = (levelable.stats.full.strength/10) * equipment.weapon.getAttack() * levelable.stats.total_multiplier.attack_power;
        //} else {
        //    //has no weapon
        //    //levelable.stats.full.attack_power = (levelable.stats.full.strength/10) * (1+skills["Unarmed"].getCurrentLvl()*0.1) * levelable.stats.total_multiplier.attack_power;
        //    levelable.stats.full.attack_power = (levelable.stats.full.strength/10) * levelable.stats.total_multiplier.attack_power * levelable.stats.full.unarmed_power;
        //}
        
        levelable.stats.total_flat.attack_power = levelable.stats.full.attack_power/levelable.stats.total_multiplier.attack_power;
        //Object.keys(levelable.xp_bonuses.total_multiplier).forEach(bonus_target => {
        //    levelable.xp_bonuses.total_multiplier[bonus_target] = 
        //            (levelable.xp_bonuses.multiplier.race[bonus_target] || 1)
        //            * (levelable.xp_bonuses.multiplier.levels[bonus_target] || 1)
        //            * (levelable.xp_bonuses.multiplier.skills[bonus_target] || 1)
        //            * (levelable.xp_bonuses.multiplier.books[bonus_target] || 1)
        //            * (levelable.xp_bonuses.multiplier.active_effects[bonus_target] || 1);
        //});

        //return skills_needing_update;
    }
}

const enemy_abilites = {
    bufotoxin(duration) {
        let statuses = ["Irritation", "Confusion", "Hallucinations",
            "Weak necrotizing venom", "Mild necrotizing venom",
            "Paralysing poison", "Infected lungs", "Convulsive poison"];

        add_active_effect(
            statuses[Math.floor(Math.random() * statuses.length)],
            duration);
    },
    stone_gaze(duration) {
        add_active_effect("petrified", duration);
    }
};

//regular enemies
(function(){
    /*
    lore note:
    wolf rats are semi-magical creatures that feed on natural magical energy; cave near the village, where they live, is filled up with it on lower levels, 
    providing them with a perfect environment;
    rats on the surface are ones that were kicked out (because space is limited and they were weak), half starving and trying to quench their hunger by eating plants and stuff
    

    */
    enemy_templates["Starving wolf rat"] = new Enemy({
        name: "Starving wolf rat",
        description: "Rat with size of a dog, starved and weakened",
        xp_value: 1,
        rank: 1,
        size: "small",
        tags: ["living", "beast", "wolf rat"],
        stats: {health: 20, attack: 4, agility: 5, dexterity: 4, magic: 0, intuition: 5, attack_speed: .8, defense: 0},
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.01}
        ]
    });

    enemy_templates["Wolf rat"] = new Enemy({
        name: "Wolf rat",
        description: "Rat with size of a dog",
        xp_value: 1,
        rank: 1,
        size: "small",
        tags: ["living", "beast", "wolf rat"],
        stats: {health: 30, attack: 6, agility: 6, dexterity: 5, intuition: 6, magic: 0, attack_speed: 1, defense: 1},
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.01},
        ]
    });
    enemy_templates["Elite wolf rat"] = new Enemy({
        name: "Elite wolf rat",
        description: "Rat with size of a dog, much more ferocious than its relatives",
        xp_value: 4,
        rank: 2,
        size: enemy_sizes.SMALL,
        tags: ["living", "beast", "wolf rat"],
        stats: {health: 80, attack: 32, agility: 30, dexterity: 24, intuition: 24, magic: 0, attack_speed: 1.5, defense: 8},
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.02},
        ]
    });
    enemy_templates["Elite wolf rat guardian"] = new Enemy({
        name: "Elite wolf rat guardian",
        description: "It's no longer dog-sized, but rather around the size of an average wolf, with thicker skin, longer claws and pure insanity in the eyes",
        xp_value: 15,
        rank: 4,
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast", "wolf rat", "monster"],
        stats: {health: 600, attack: 60, agility: 50, dexterity: 50, intuition: 50, magic: 0, attack_speed: 1.2, defense: 30},
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.02},
            {item_name: "Weak monster bone", chance: 0.005},
        ]
    });
    enemy_templates["Wall rat"] = new Enemy({
        name: "Wall rat",
        description: "They don't live in the walls, they ARE the walls. Insane writhing masses of teeth, fangs, and tails, that make no logical sense. An abomination that cannot exist, and yet it does",
        xp_value: 50,
        rank: 8,
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "wolf rat", "monster", "eldritch"],
        stats: {health: 4000, attack: 100, agility: 2, dexterity: 120, intuition: 200, magic: 0, attack_speed: 2, attack_count: 4, defense: 20},
        loot_list: [
            {item_name: "Rat tail", chance: 0.08},
            {item_name: "Rat fang", chance: 0.08},
        ],
    });

    enemy_templates["Starving wolf"] = new Enemy({
        name: "Starving wolf", description: "A big, wild and hungry canine", 
        xp_value: 5,
        rank: 2,
        tags: ["living", "beast"],
        stats: {health: 200, attack: 22, agility: 34, dexterity: 34, intuition: 32, magic: 0, attack_speed: 1, defense: 12},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.03},
            {item_name: "Wolf pelt", chance: 0.01},
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Young wolf"] = new Enemy({
        name: "Young wolf",
        description: "A small, wild canine",
        xp_value: 5,
        rank: 2,
        tags: ["living", "beast"],
        stats: {health: 150, attack: 25, agility: 34, dexterity: 30, intuition: 24, magic: 0, attack_speed: 1.4, defense: 6},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.03},
            {item_name: "Wolf pelt", chance: 0.01},
        ],
        size: enemy_sizes.SMALL,
    });

    enemy_templates["Wolf"] = new Enemy({
        name: "Wolf",
        description: "A large, wild canine",
        xp_value: 8,
        rank: 3,
        tags: ["living", "beast"],
        stats: {health: 250, attack: 40, agility: 50, dexterity: 50, intuition: 40, magic: 0, attack_speed: 1.3, defense: 20},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.04},
            {item_name: "Wolf pelt", chance: 0.02},
            {item_name: "High quality wolf fang", chance: 0.0005}
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Direwolf"] = new Enemy({
        name: "Direwolf",
        description: "A powerful wild wolf variant of unmatched ferocity",
        xp_value: 20,
        rank: 7,
        tags: ["living", "beast"],
        stats: {health: 1000, attack: 160, agility: 160, dexterity: 70, intuition: 70, magic: 0, attack_speed: 1.4, defense: 30},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.08},
            {item_name: "Wolf pelt", chance: 0.04},
            {item_name: "High quality wolf fang", chance: 0.001},
            {item_name: "Weak monster bone", chance: 0.02}
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Direwolf hunter"] = new Enemy({
        name: "Direwolf hunter",
        description: "A powerful wild wolf variant of unmatched ferocity, the strongest and heaviest out of all direwolves",
        xp_value: 30,
        rank: 7,
        tags: ["living", "beast"],
        stats: {health: 2000, attack: 240, agility: 130, dexterity: 80, intuition: 90, magic: 0, attack_speed: 1.1, defense: 40},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.12},
            {item_name: "Wolf pelt", chance: 0.06},
            {item_name: "Weak monster bone", chance: 0.02},
            {item_name: "High quality wolf fang", chance: 0.0015}
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Boar"] = new Enemy({
        name: "Boar",
        description: "A big wild creature, with thick skin and large tusks",
        xp_value: 10,
        rank: 5,
        tags: ["living", "beast"],
        stats: {health: 600, attack: 50, agility: 30, dexterity: 50, intuition: 60, magic: 0, attack_speed: 1, defense: 35},
        loot_list: [
            {item_name: "Boar hide", chance: 0.04},
            {item_name: "Boar meat", chance: 0.02},
            {item_name: "Boar tusk", chance: 0.02},
            {item_name: "High quality boar tusk", chance: 0.0005},
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Boar matriarch"] = new Enemy({
        name: "Boar matriarch",
        description: "A huge boar sow, enraged by threatening her children",
        xp_value: 20,
        rank: 6,
        tags: ["living", "beast"],
        stats: {health: 2400, attack: 300, agility: 80, dexterity: 500, intuition: 100, magic: 0, attack_speed: 1.5, defense: 70},
        loot_list: [
            {item_name: "Boar hide", chance: 0.08},
            {item_name: "Boar meat", chance: 0.05},
            {item_name: "Boar tusk", chance: 0.05},
            {item_name: "High quality boar tusk", chance: 0.002},
        ],
        size: enemy_sizes.LARGE,
    });

    enemy_templates["Grand old boar"] = new Enemy({
        name: "Grand old boar",
        description: "An ancient, solitary boar. Giant in stature and honed by age",
        xp_value: 30,
        rank: 7,
        tags: ["living", "beast"],
        stats: {health: 4800, attack: 400, agility: 100, dexterity: 600, intuition: 150, magic: 0, attack_speed: 1, defense: 105},
        loot_list: [
            {item_name: "Boar hide", chance: 0.12},
            {item_name: "Boar meat", chance: 0.08},
            {item_name: "Boar tusk", chance: 0.1},
            {item_name: "High quality boar tusk", chance: 0.005},
        ],
        size: enemy_sizes.LARGE,
    });

    enemy_templates["Angry mountain goat"] = new Enemy({
        name: "Angry mountain goat",
        description: "It's a mountain goat and it's angry",
        xp_value: 15,
        rank: 6,
        tags: ["living", "beast"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 600, attack: 120, agility: 100, dexterity: 60, magic: 0, intuition: 60, attack_speed: 0.5, defense: 50},
        loot_list: [
            {item_name: "Mountain goat hide", chance: 0.04},
            {item_name: "Goat meat", chance: 0.02},
            {item_name: "Mountain goat horn", chance: 0.02},
            {item_name: "Pristine mountain goat horn", chance: 0.0005},
        ],
    });

    enemy_templates["Forest bear"] = new Enemy({
        name: "Forest bear",
        description: "A mighty and dangerous predator with thick skin, sharp teeth, and dangerous claws",
        xp_value: 60,
        rank: 8,
        tags: ["living", "beast"],
        stats: {health: 6000, attack: 600, agility: 160, dexterity: 200, intuition: 200, magic: 0, attack_speed: 0.8, defense: 500},
        loot_list: [
            {item_name: "Bear hide", chance: 0.05},
            {item_name: "Bear meat", chance: 0.1},
            {item_name: "Bear claw", chance: 0.1},
            {item_name: "Sharp bear claw", chance: 0.002},
        ],
        size: enemy_sizes.LARGE,
    });

    enemy_templates["Frog"] = new Enemy({
        name: "Frog",
        description: "A huge beast with muscular legs and a mouth large enough to swallow a direwolf whole",
        xp_value: 80,
        rank: 8,
        tags: ["living", "beast"],
        stats: {health: 12000, attack: 500, agility: 250, dexterity: 300, intuition: 100, magic: 0, attack_speed: 0.8, defense: 400},
        loot_list: [
            {item_name: "Frog meat", chance: 0.08},
            {item_name: "Frog hide", chance: 0.05},
            {item_name: "Toxin gland", chance: 0.1},
            {item_name: "Bufonite", chance: 0.002},
            {item_name: "Weak monster bone", chance: 0.05},
        ],
        size: enemy_sizes.LARGE,
        on_hit: (character) => {
            const roll = Math.random();
            if(roll < 0.1) {
                add_active_effect("Sticky", 30);
                return "The frog's long tongue leaves you covered in sticky saliva!";
            } else if (roll < 0.2) {
                enemy_abilites.bufotoxin(10);
                return "The frog's attack leaves some of its toxins on you!";
            }
        },
        on_damaged: (character) => {
            const roll = Math.random();
            if (character.getEquipment().weapon == null && roll < 0.1) {
                enemy_abilites.bufotoxin(10);
                return "Touching the frog with your bare hands leaves them covered in toxins!";
            }
            else if (character.getEquipment().weapon != null && roll < 0.05) {
                enemy_abilites.bufotoxin(10);
                return "Striking the frog causes some toxins to splash on you!";
            }
        },
    });

    enemy_templates["Red ant swarm"] = new Enemy({
        name: "Red ant swarm",
        description: "A swarm of angry red ants, each the size of a regular rat",
        xp_value: 20,
        rank: 7,
        tags: ["living", "insect"],
        stats: {health: 600, attack: 4, agility: 100, dexterity: 200, intuition: 100, magic: 0, attack_speed: 1.5, attack_count: 30, defense: 10},
        size: enemy_sizes.SMALL,
        loot_list: [
            {item_name: "Oneberry", chance: 0.005},
            {item_name: "Golmoon leaf", chance: 0.005},
            {item_name: "Belmart leaf", chance: 0.005},
            {item_name: "Wood log", chance: 0.002},
        ],
    });

    enemy_templates["Red ant queen"] = new Enemy({
        name: "Red ant queen",
        description: "A red ant queen, despite her decent size she's not much of a fighter",
        xp_value: 10,
        rank: 5,
        tags: ["living", "insect"],
        stats: {health: 200, attack: 20, agility: 50, dexterity: 200, intuition: 100, magic: 0, attack_speed: 0.5, defense: 20},
        size: enemy_sizes.SMALL,
    });

    enemy_templates["Huge dragonfly"] = new Enemy({
        name: "Huge dragonfly",
        description: "A huge, hostile dragonfly, with a nasty poisoned stinger",
        xp_value: 15,
        rank: 6,
        tags: ["living", "insect"],
        stats: {health: 300, attack: 40, agility: 200, dexterity: 150, intuition: 100, magic: 0, attack_speed: 1.5, defense: 5},
        size: enemy_sizes.SMALL,
        on_hit: () => {
            const roll = Math.random();
            if(roll < 0.2) {
                add_active_effect("Dragonfly venom", 10);
                return "The dragonfly quickly stabs you with its stinger and retreats";
            }
        },
    });

    enemy_templates["Dragonfly queen"] = new Enemy({
        name: "Dragonfly queen",
        description: "An exceptionally huge, hostile dragonfly, with a nasty poisoned stinger",
        xp_value: 30,
        rank: 6,
        tags: ["living", "insect"],
        stats: {health: 800, attack: 80, agility: 280, dexterity: 200, intuition: 100, magic: 0, attack_speed: 1.1, defense: 10},
        size: enemy_sizes.SMALL,
        on_hit: () => {
            const roll = Math.random();
            if(roll < 0.2) {
                add_active_effect("Dragonfly queen venom", 10);
                return "The dragonfly queen quickly stabs you with its large stinger and retreats";
            }
        },
    });

    enemy_templates["Slums thug"] = new Enemy({
        name: "Slums thug",
        description: "A nasty thug with shabby equipment",
        xp_value: 10,
        rank: 5,
        tags: ["living", "human"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 500, attack: 60, agility: 60, dexterity: 60, magic: 0, intuition: 60, attack_speed: 1.7, defense: 45},
    });
	
	enemy_templates["River crab"] = new Enemy({
        name: "River crab",
        description: "A crab the size of a small boulder",
        xp_value: 30,
        rank: 7,
        size: enemy_sizes.SMALL,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 2000, attack: 75, agility: 120, dexterity: 90, intuition: 50, magic: 0, attack_speed: 1.3, attack_count: 2, defense: 145},
        loot_list: [
            {item_name: "Crab meat", chance: 0.02},
        ]
    });

	enemy_templates["Stone crab"] = new Enemy({
        name: "Stone crab",
        description: "A crab the size of a large boulder, and about as hard to crack open",
        xp_value: 50,
        rank: 8,
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 7000, attack: 160, agility: 180, dexterity: 160, intuition: 120, magic: 0, attack_speed: 1.7, attack_count: 2, defense: 700},
        loot_list: [
            {item_name: "Crab meat", chance: 0.05},
            {item_name: "Crab claw", chance: 0.01},
            {item_name: "Giant crab claw", chance: 0.005},
        ]
    });

	enemy_templates["Alligator"] = new Enemy({
        name: "Alligator",
        description: "An alligator in it's natural habitat is one of the deadliest predators in nature",
        xp_value: 150,
        rank: 9,
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 16750, attack: 830, agility: 250, dexterity: 350, intuition: 120, magic: 0, attack_speed: 1.6, defense: 545},
        loot_list: [
            {item_name: "Alligator meat", chance: 0.02},
            {item_name: "Alligator skin", chance: 0.01},
        ]
    });

	enemy_templates["Snapping turtle"] = new Enemy({
        name: "Snapping turtle",
        description: "A large turtle with an incredibly dense shell",
        xp_value: 250,      //in between alligator and snake because it'll probably take the longest to kill during post-completion grinding
        rank: 10,
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 22000, attack: 525, agility: 230, dexterity: 220, intuition: 130, magic: 0, attack_speed: 0.9, defense: 1000},
        loot_list: [
            {item_name: "Turtle meat", chance: 0.02},
            {item_name: "Turtle shell", chance: 0.005},
        ]
    });

	enemy_templates["Giant snake"] = new Enemy({
        name: "Giant snake",
        description: "This large snake is fast enough to catch even the most cautious warriors by surprise",
        xp_value: 300,  //more than alligator and turtle because initially the most dangerous
        rank: 10,
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 12500, attack: 440, agility: 260, dexterity: 460, intuition: 150, magic: 0, attack_speed: 2.7, defense: 385},
        loot_list: [
            {item_name: "Giant snake meat", chance: 0.02},
            {item_name: "Giant snake skin", chance: 0.01},
        ]
    });

    enemy_templates["Grizzly bear"] = new Enemy({
        name: "Grizzly bear",
        description: "An especially vicious version of the already mighty and dangerous predator with thicker skin, sharper teeth, and more dangerous claws",
        xp_value: 120,
        rank: 9,
        tags: ["living", "beast"],
        stats: {health: 12000, attack: 800, agility: 180, dexterity: 250, intuition: 250, magic: 0, attack_speed: 0.9, defense: 600},
        loot_list: [
            {item_name: "Bear meat", chance: 0.1},
            {item_name: "Bear hide", chance: 0.1},
            {item_name: "Bear claw", chance: 0.2},
            {item_name: "Sharp bear claw", chance: 0.005},
        ],
        size: enemy_sizes.LARGE,
    });
    enemy_templates["Owlbear"] = new Enemy({
        name: "Owlbear",
        description: "A squat, burly species of gryphon, with the front part of an owl and the hindquarters of a bear. While its large heft makes it worse at flying than its kin, it is still more agile than it looks",
        xp_value: 180,
        rank: 10,
        tags: ["living", "beast"],
        stats: {health: 18000, attack: 900, agility: 240, dexterity: 300, intuition: 300, magic: 0, attack_speed: 1, defense: 700},
        loot_list: [
            {item_name: "Animal fat", chance: 0.2},
            {item_name: "Bear hide", chance: 0.2},
            {item_name: "Gryphon feather", chance: 0.1},
            {item_name: "Gryphon pinion", chance: 0.002},
            {item_name: "Monster beak", chance: 0.005},
        ],
        size: enemy_sizes.LARGE,
    });

    enemy_templates["Bandersnatch"] = new Enemy({
        name: "Bandersnatch",
        description: "An ambush predator that prefers to hide its body high in the trees and swipe at prey with its extremely elongated limbs and neck",
        xp_value: 100,
        rank: 8,
        tags: ["living", "beast"],
        stats: {health: 4000, attack: 720, agility: 260, dexterity: 320, intuition: 360, magic: 0, attack_speed: 1.5, defense: 80},
        loot_list: [
            {item_name: "Bandersnatch claw", chance: 0.12},
            {item_name: "Wolf pelt", chance: 0.12},
            {item_name: "Monster bone", chance: 0.02},
            {item_name: "Frumious claw", chance: 0.0015}
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Grizzly squirrel"] = new Enemy({
        name: "Grizzly squirrel",
        description: "Small and furious",
        xp_value: 40,
        rank: 6,
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 800, attack: 320, agility: 300, dexterity: 240, intuition: 240, magic: 0, attack_speed: 3, defense: 80},
        loot_list: []
    });

    enemy_templates["Basilisk"] = new Enemy({
        name: "Basilisk",
        description: "A many limbed cousin of the alligator. Hypnotizes prey with its bulbous eyes before chomping down",
        xp_value: 200,
        rank: 10,
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 18000, attack: 830, agility: 300, dexterity: 400, intuition: 200, magic: 0, attack_speed: 1.6, defense: 545},
        loot_list: [
            {item_name: "Alligator meat", chance: 0.05},
            {item_name: "Alligator skin", chance: 0.02},
            {item_name: "Monster bone", chance: 0.02},
            {item_name: "Evil eye", chance: 0.002},
        ],
        on_hit: (character) => {
            const roll = Math.random();
            if(roll < 0.3) {
                enemy_abilites.stone_gaze(30);
                return "The basilisk makes eye contact!";
            }
        },
    });

    enemy_templates["Catoblepas"] = new Enemy({
        name: "Catoblepas",
        description: "A huge bovine creature, with a scaly hide, a shaggy mane and horns so huge it cannot freely lift its head. "
            + "Because it feeds exclusively on toxic plants, even with its head down it's poisonous breath is enough to drive away most predators. "
            + "If forced to defend itself by raising its head, it's paralyzing gaze combined with the full extend of its toxic breath is incredibly deadly",
        xp_value: 300,
        rank: 11,
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 25000, attack: 525, agility: 100, dexterity: 100, intuition: 130, magic: 0, attack_speed: 0.3, defense: 545},
        loot_list: [
            {item_name: "Monster bone", chance: 0.03},
            {item_name: "Alligator skin", chance: 0.03},
            {item_name: "Catoblepas liver", chance: 0.03},
            {item_name: "Evil eye", chance: 0.003}
        ],
        on_hit: (character) => {
            const roll = Math.random();
            if(roll < 0.2) {
                enemy_abilites.stone_gaze(30);
                add_active_effect("Deadly necrotizing venom", 10);
                add_active_effect("Infected lungs", 10);
                return "The catoblepas manages to raise its head and makes eye contact!";
            }
        },
    });

    //TODO unicorn
    enemy_templates["Unicorn"] = new Enemy({
        name: "Unicorn",
        description: "",
        xp_value: 15,
        rank: 6,
        tags: ["living", "beast"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 1200, attack: 150, agility: 100, dexterity: 70, magic: 0, intuition: 60, attack_speed: 0.5, defense: 60},
        loot_list: [
            {item_name: "Mountain goat hide", chance: 0.04},
            {item_name: "Goat meat", chance: 0.02},
            {item_name: "Mountain goat horn", chance: 0.02},
            {item_name: "Pristine mountain goat horn", chance: 0.0005},
        ],
    });

    //TODO
    enemy_templates["Almiraj"] = new Enemy({
        name: "Almiraj",
        description: "",
        xp_value: 30,
        rank: 7,
        tags: ["living", "beast"],
        stats: {health: 2000, attack: 480, agility: 260, dexterity: 80, intuition: 180, magic: 0, attack_speed: 0.8, defense: 40},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.12},
            {item_name: "Wolf pelt", chance: 0.06},
            {item_name: "Weak monster bone", chance: 0.02},
            {item_name: "High quality wolf fang", chance: 0.0015}
        ],
        size: enemy_sizes.MEDIUM,
    });
})();


//challenge enemies
(function(){
    enemy_templates["Village guard (heavy)"] = new Enemy({
        name: "Village guard (heavy)", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 4,
        tags: ["living", "human"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 300, attack: 50, agility: 20, dexterity: 80, magic: 0, intuition: 20, attack_speed: 0.2, defense: 30},
    });
    enemy_templates["Village guard (quick)"] = new Enemy({
        name: "Village guard (quick)", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 4,
        tags: ["living", "human"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 300, attack: 20, agility: 20, dexterity: 50, magic: 0, intuition: 20, attack_speed: 2, defense: 10},
    });
    enemy_templates["Suspicious wall"] = new Enemy({
        name: "Suspicious wall", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 1,
        tags: ["inanimate"],
        size: enemy_sizes.LARGE,
        stats: {health: 10000, attack: 0, agility: 0, dexterity: 0, magic: 0, intuition: 0, attack_speed: 0.000001, defense: 100},
    });

    enemy_templates["Suspicious man"] = new Enemy({
        name: "Suspicious man", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 5,
        tags: ["living", "human"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 400, attack: 60, agility: 60, dexterity: 60, magic: 0, intuition: 60, attack_speed: 2, defense: 30},
    });

    enemy_templates["Angry-looking mountain goat"] = new Enemy({
        name: "Angry-looking mountain goat", 
        description: "It's a mountain goat and it's angry", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 6,
        tags: ["living", "beast"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 1200, attack: 150, agility: 100, dexterity: 70, magic: 0, intuition: 60, attack_speed: 0.5, defense: 60},
    });
	enemy_templates["Giant crab"] = new Enemy({
        name: "Giant crab",
        description: "This was the biggest crab you had ever seen. It's also the smallest crab you had ever seen",  //descriptions of challenge fights aren't visible, but this is a joke based on the fact that the player hasn't seen any other crab enemies yet
        add_to_bestiary: false,
        xp_value: 1,
        rank: 11,
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 30000, attack: 250, agility: 600, dexterity: 1000, intuition: 70, magic: 0, attack_speed: 1.3, attack_count: 2, defense: 4000},
    });

	enemy_templates["Enraged giant crab"] = new Enemy({     //not working at present, not sure where the problem is
        name: "Enraged giant crab",
        description: "Graa~! Crab battle!",     //reference to the Metal Gear Solid 3 flash animation "Crab Battle"
        add_to_bestiary: false,
        xp_value: 1,
        rank: 11,
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 22000, attack: 400, agility: 450, dexterity: 700, intuition: 100, magic: 0, attack_speed: 1.6, attack_count: 2, defense: 2000},
        loot_list: [{item_name: "Giant crab claw", chance: 1}],
    });

    enemy_templates["Warthog"] = new Enemy({
        name: "Warthog",
        description: "A large, aggressive porcine creature with a tough hide and large tusks",
        xp_value: 30,
        add_to_bestiary: false,
        rank: 8,
        tags: ["living", "beast"],
        stats: {health: 12000, attack: 600, agility: 80, dexterity: 800, intuition: 100, magic: 0, attack_speed: 0.6, defense: 600},
        loot_list: [
            {item_name: "Boar hide", chance: 0.08},
            {item_name: "Boar meat", chance: 0.1},
            {item_name: "Boar tusk", chance: 0.05},
            {item_name: "High quality boar tusk", chance: 0.005},
        ],
        size: enemy_sizes.LARGE,
    });

})();

Object.keys(enemy_templates).forEach(enemy_key => {
    enemy_templates[enemy_key].id = enemy_key;

    enemy_templates[enemy_key].loot_list.forEach(item => {
        droplist[item.item_name] = true;
    });
});


export {Enemy, enemy_templates, enemy_killcount, tags_for_droprate_modifier_skills, enemy_tag_to_skill_mapping, droplist};