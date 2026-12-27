"use strict";

import { availabilities, talkables } from "./component_references.js";
import { dialogue_owners } from "../components/dialogue_component.js";
import { equipments } from "../components/equipment_component.js";
import { inventories } from "../components/inventory_component.js";
import NPC from "../models/NPC.js";
import { levels } from "./component_references.js";
//import { bios } from "../models/person.js";
import { dialogues } from "./dialogues.js";
import { traders } from "./traders.js";

dialogue_owners["npc"] = {};
availabilities["person"] = {};
availabilities["dialogue"] = {};
availabilities["textline"] = {};
//availabilities["action"] = {}; //handled in game_action.js
availabilities["trader"] = {};
inventories["trader"] = {};

class NPCRegistryC {
    #npcs = {};

    add(npc_id, npc) {
        this.#npcs[npc_id] = npc;

        npc.id = npc_id;

        const dialogue = npc.getDialogueComponent();

        inventories["person"][npc_id] = npc.getInventoryComponent();
        equipments["person"][npc_id] = npc.getEquipmentComponent();
        levels["person"][npc_id] = npc.getLevelableComponent();
        talkables["person"][npc_id] = dialogue;
        //bios[npc_id] = npc.getBioComponent(); //skipped, there is no need to save NPC bio

        availabilities["person"][npc_id] = npc.getAvailabilityComponent();
        availabilities["dialogue"][npc_id] = dialogue.getAvailabilityComponent();

        Object.keys(dialogue.textlines).forEach(textline_key => {
            availabilities["textline"][npc_id+":"+textline_key] = dialogue.textlines[textline_key].getAvailabilityComponent();
        });

        dialogue_owners["npc"][dialogue.name] = npc_id;

        if(npc.tags.trader) {
            inventories["trader"][npc_id] = npc.getTraderComponent().getInventoryComponent();
            availabilities["trader"][npc_id] = npc.getTraderComponent().getAvailabilityComponent();
        }
    }

    get(npc_id) {
        if(!this.#npcs[npc_id]) {
            throw new Error(`No npc with id of "${npc_id}" was found!`);
        }
        return this.#npcs[npc_id];
    }

    getAll() {
        return this.#npcs;
    }
}

const NPCRegistry = new NPCRegistryC();

//village
NPCRegistry.add("villageElder", new NPC({name: "village elder", dialogue: dialogues["village elder"]}));
NPCRegistry.add("villageGuard", new NPC({name: "village guard", dialogue: dialogues["village guard"]}));
NPCRegistry.add("oldCraftsman", new NPC({name: "old craftsman", dialogue: dialogues["old craftsman"]}));
NPCRegistry.add("villageMillers", new NPC({name: "village millers", dialogue: dialogues["village millers"]}));
NPCRegistry.add("villageTrader", new NPC({name: "village trader", trader: traders["village trader"]}));

//slums
NPCRegistry.add("suspiciousMan", new NPC({name: "suspicious man", dialogue: dialogues["suspicious man"]}));
NPCRegistry.add("oldWomanOfTheSlums", new NPC({name: "old woman of the slums", dialogue: dialogues["old woman of the slums"]}));
NPCRegistry.add("suspiciousTrader", new NPC({name: "suspicious trader", trader: traders["suspicious trader"]}));

//town
NPCRegistry.add("gateGuard", new NPC({name: "gate guard", dialogue: dialogues["gate guard"]}));
NPCRegistry.add("gallowsGuard", new NPC({name: "gallows guard", dialogue: dialogues["gallows guard"]}));
NPCRegistry.add("farmSupervisor", new NPC({name: "farm supervisor", dialogue: dialogues["farm supervisor"]}));
NPCRegistry.add("nekomimiProprietress", new NPC({name: "nekomimi proprietress", dialogue: dialogues["nekomimi proprietress"], trader: traders["nekomimi trader"]}));
NPCRegistry.add("catCafeOwner", new NPC({name: "cat cafe owner", dialogue: dialogues["cat cafe owner"], trader: traders["cat cafe trader"]}));
NPCRegistry.add("templePriest", new NPC({name: "temple priest", dialogue: dialogues["temple priest"]}));

NPCRegistry.add("townSmith", new NPC({id:"town smith", name: "blacksmith", dialogue: dialogues["town smith"], trader: traders["town smith"]}));
NPCRegistry.add("resourceTrader", new NPC({name: "resource trader", trader: traders["resource trader"]}));
NPCRegistry.add("processedResourceTrader", new NPC({name: "processed resource trader", trader: traders["processed resource trader"]}));
NPCRegistry.add("townAlchemist", new NPC({name: "town alchemist", dialogue: dialogues["town alchemist"], trader: traders["town alchemist"]}));
NPCRegistry.add("weaponTrader", new NPC({name: "weapon trader", trader: traders["weapon trader"]}));
NPCRegistry.add("armorTrader", new NPC({name: "armor trader", trader: traders["armor trader"]}));

//swamp
NPCRegistry.add("swamplandChief", new NPC({name: "swampland chief", dialogue: dialogues["swampland chief"]}));
NPCRegistry.add("swamplandCook", new NPC({name: "swampland cook", dialogue: dialogues["swampland cook"]}));
NPCRegistry.add("swamplandTailor", new NPC({name: "swampland tailor", dialogue: dialogues["swampland tailor"]}));
NPCRegistry.add("swamplandTanner", new NPC({name: "swampland tanner", dialogue: dialogues["swampland tanner"]}));
NPCRegistry.add("swamplandScout", new NPC({name: "swampland scout", dialogue: dialogues["swampland scout"]}));
NPCRegistry.add("swamplandTrader", new NPC({name: "swampland trader", trader: traders["swampland trader"]}));


//rats
NPCRegistry.add("rat1", new NPC({name: "strange short person", dialogue: dialogues["rat 1"]}));
NPCRegistry.add("rat2", new NPC({name: "strange short person", dialogue: dialogues["rat 2"]}));
NPCRegistry.add("rat3", new NPC({name: "strange short person", dialogue: dialogues["rat 3"]}));
NPCRegistry.add("rat4", new NPC({name: "strange tall person", dialogue: dialogues["rat 4"]}));

export default NPCRegistry;
