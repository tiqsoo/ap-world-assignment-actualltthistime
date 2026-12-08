namespace SpriteKind {
    export const HomePort = SpriteKind.create()
    export const Cargo = SpriteKind.create()
    export const FortMarker = SpriteKind.create()
    export const ColonyMarker = SpriteKind.create()
    export const ColonyNPC = SpriteKind.create()
    export const Sailor = SpriteKind.create()
    export const DockMarker = SpriteKind.create()
    export const ColonyDecoration = SpriteKind.create()
}
const MAP_WIDTH = 200
const MAP_HEIGHT = 200

function placeColonyDecoration(assetImg: Image, col: number, row: number): void {
    const prop = sprites.create(assetImg.clone(), SpriteKind.ColonyDecoration)
    prop.z = 16
    tiles.placeOnTile(prop, tiles.getTileLocation(col, row))
}

let worldTerrain: Image
let worldMap: tiles.TileMapData

function buildWorldMap(): void {
    worldTerrain = myTiles.terrain
    worldMap = tilemap`level1`
    tiles.setCurrentTilemap(worldMap)
    setSailorTerrainMode(false)
}

const PLAYER_START_COL = 95
const PLAYER_START_ROW = 35
const HOME_PORT_COL = 93
const HOME_PORT_ROW = 33
const DOCK_COL = 58
const DOCK_ROW = 72
const SAILOR_START_COL = 56
const SAILOR_START_ROW = 72
const CARGO_COL = 55
const CARGO_ROW = 74
const FORT_ONE_COL = 52
const FORT_ONE_ROW = 55
const FORT_TWO_COL = 145
const FORT_TWO_ROW = 72
const COLONY_COL = 52
const COLONY_ROW = 69
const COLONY_NPC_COL = 54
const COLONY_NPC_ROW = 71
const PIRATE_COL = 76
const PIRATE_ROW = 64
const NORMAL_SHIP_SPEED = 90
const COMPASS_BOOST_SPEED = 145
const COMPASS_BOOST_DURATION_MS = 2000
let hasCargo = false
let pirateHitLock = false
let pirateAlerted = false
let pirateWaitTicks = 0
let compassBoostTicks = 0
let sailorMode = false
let traderSpoken = false
let homePort: Sprite
let cargo: Sprite
let colony: Sprite
let colonyNPC: Sprite
let dockMarker: Sprite
let sailor: Sprite

game.splash("The Atlantic Trade Route", "Bring Caribbean cargo to London")
buildWorldMap()

let mySprite = sprites.create(images.atlantic_trade_route_assets.ship.clone(), SpriteKind.Player)
mySprite.z = 20
mySprite.setFlag(SpriteFlag.StayInScreen, false)
mySprite.setFlag(SpriteFlag.GhostThroughWalls, false)
info.setLife(3)
info.setScore(0)
tiles.placeOnTile(mySprite, tiles.getTileLocation(PLAYER_START_COL, PLAYER_START_ROW))
scene.cameraFollowSprite(mySprite)
controller.moveSprite(mySprite, NORMAL_SHIP_SPEED, NORMAL_SHIP_SPEED)

let myEnemy = sprites.create(images.atlantic_trade_route_assets.pirateShip.clone(), SpriteKind.Enemy)
myEnemy.z = 20
myEnemy.setFlag(SpriteFlag.GhostThroughWalls, false)
tiles.placeOnTile(myEnemy, tiles.getTileLocation(PIRATE_COL, PIRATE_ROW))

homePort = sprites.create(images.atlantic_trade_route_assets.unionJackPort.clone(), SpriteKind.HomePort)
homePort.z = 16
tiles.placeOnTile(homePort, tiles.getTileLocation(HOME_PORT_COL, HOME_PORT_ROW))

dockMarker = sprites.create(images.atlantic_trade_route_assets.dock.clone(), SpriteKind.DockMarker)
dockMarker.z = 15
tiles.placeOnTile(dockMarker, tiles.getTileLocation(DOCK_COL, DOCK_ROW))

let fortOne = sprites.create(images.atlantic_trade_route_assets.fort.clone(), SpriteKind.FortMarker)
fortOne.z = 14
tiles.placeOnTile(fortOne, tiles.getTileLocation(FORT_ONE_COL, FORT_ONE_ROW))
let fortTwo = sprites.create(images.atlantic_trade_route_assets.fortVariant2.clone(), SpriteKind.FortMarker)
fortTwo.z = 14
tiles.placeOnTile(fortTwo, tiles.getTileLocation(FORT_TWO_COL, FORT_TWO_ROW))

colony = sprites.create(images.atlantic_trade_route_assets.colony.clone(), SpriteKind.ColonyMarker)
colony.z = 15
tiles.placeOnTile(colony, tiles.getTileLocation(COLONY_COL, COLONY_ROW))
colonyNPC = sprites.create(images.atlantic_trade_route_assets.trader.clone(), SpriteKind.ColonyNPC)
colonyNPC.z = 18
tiles.placeOnTile(colonyNPC, tiles.getTileLocation(COLONY_NPC_COL, COLONY_NPC_ROW))

// Add a few buildings and props around the colony.
placeColonyDecoration(images.atlantic_trade_route_assets.palmTree, 49, 67)
placeColonyDecoration(images.atlantic_trade_route_assets.storehouse, 51, 66)
placeColonyDecoration(images.atlantic_trade_route_assets.marketStall, 55, 69)
placeColonyDecoration(images.atlantic_trade_route_assets.cratesAndBarrel, 51, 70)

function spawnCargoAtColony(): void {
    if (!hasCargo) {
        cargo = sprites.create(images.atlantic_trade_route_assets.cargo.clone(), SpriteKind.Cargo)
        cargo.z = 18
        tiles.placeOnTile(cargo, tiles.getTileLocation(CARGO_COL, CARGO_ROW))
    }
}

function spritesTouch(first: Sprite, second: Sprite): boolean {
    return Math.abs(first.x - second.x) < (first.width + second.width) / 2 &&
        Math.abs(first.y - second.y) < (first.height + second.height) / 2
}

function collectCargo(item: Sprite): void {
    if (sailorMode && traderSpoken && !hasCargo) {
        hasCargo = true
        item.destroy(effects.disintegrate)
        info.changeScoreBy(10)
        game.showLongText("Cargo secured! Return to the wooden dock, press A to board, and sail back to London.", DialogLayout.Bottom)
    }
}

function handlePirateCollision(player: Sprite): void {
    if (!pirateHitLock && !sailorMode) {
        pirateHitLock = true
        info.changeLifeBy(-1)
        player.setFlag(SpriteFlag.GhostThroughSprites, true)
        tiles.placeOnTile(player, tiles.getTileLocation(PLAYER_START_COL, PLAYER_START_ROW))
        myEnemy.setPosition(PIRATE_COL * 16 + 8, PIRATE_ROW * 16 + 8)
        pirateAlerted = false
        pirateWaitTicks = 20
        if (hasCargo) {
            hasCargo = false
            spawnCargoAtColony()
            game.splash("Cargo lost!", "It has been dropped at the colony.")
        }
        pause(900)
        player.setFlag(SpriteFlag.GhostThroughSprites, false)
        pirateHitLock = false
    }
}

function distanceToTile(sprite: Sprite, col: number, row: number): number {
    const dx = sprite.x - (col * 16 + 8)
    const dy = sprite.y - (row * 16 + 8)
    return Math.sqrt(dx * dx + dy * dy)
}

function blockLargeObject(col: number, row: number): void {
    for (let x = 0; x < 2; x++) {
        for (let y = 0; y < 2; y++) {
            worldMap.setWall(col + x, row + y, true)
        }
    }
}

function setSailorTerrainMode(onFoot: boolean): void {
    // Update collision around the colony when switching between ship and sailor.
    for (let x = 0; x < MAP_WIDTH; x++) {
        for (let y = 0; y < MAP_HEIGHT; y++) {
            const tileIndex = worldTerrain.getPixel(x, y)
            const boundary = x == 0 || y == 0 || x == MAP_WIDTH - 1 || y == MAP_HEIGHT - 1
            if (onFoot) {
                // The sailor walks on land and coast, never into ocean, forest,
                // shallow surf, the route marker, or mountains.
                worldMap.setWall(x, y, boundary || tileIndex == 1 || tileIndex == 4 || tileIndex == 5 || tileIndex == 6 || tileIndex == 7)
            } else {
                // The ship sails on water and shallow water; all land is solid.
                worldMap.setWall(x, y, boundary || tileIndex == 2 || tileIndex == 3 || tileIndex == 4 || tileIndex == 7)
            }
        }
    }
    if (onFoot) {
        // Buildings and props block the sailor.
        // The colony and trader sprites are larger than one tile, so block their full 2x2 footprints.
        blockLargeObject(COLONY_NPC_COL, COLONY_NPC_ROW)
        blockLargeObject(COLONY_COL, COLONY_ROW)
        worldMap.setWall(49, 67, true)
        worldMap.setWall(51, 66, true)
        worldMap.setWall(55, 69, true)
        worldMap.setWall(51, 70, true)
    }
}

// Keep the pirate out of shallow water and land.
// Check the pirate and compass every tenth of a second.
game.onUpdateInterval(100, function () {
    // Fallback contact checks: Arcade overlap events can be missed when a
    // sprite is repositioned or collision flags are changing during a mode switch.
    if (!sailorMode && !pirateHitLock && spritesTouch(mySprite, myEnemy)) {
        handlePirateCollision(mySprite)
        return
    }
    if (sailorMode && traderSpoken && !hasCargo && cargo && sailor && spritesTouch(sailor, cargo)) {
        collectCargo(cargo)
    }
    // Distance check keeps delivery reliable at the edge of the harbor.
    if (hasCargo && !sailorMode && distanceToTile(mySprite, HOME_PORT_COL, HOME_PORT_ROW) <= 40) {
        completeLondonDelivery()
        return
    }

    if (compassBoostTicks > 0) {
        compassBoostTicks += -1
        if (compassBoostTicks == 0 && !sailorMode) {
            controller.moveSprite(mySprite, NORMAL_SHIP_SPEED, NORMAL_SHIP_SPEED)
        }
    }

    // The pirate waits while the player is on land.
    if (sailorMode) {
        myEnemy.setVelocity(0, 0)
        return
    }

    // Give the ship a few seconds to leave the dock.
    if (pirateWaitTicks > 0) {
        pirateWaitTicks += -1
        myEnemy.setVelocity(0, 0)
        return
    }

    // The pirate starts following when the ship gets close.
    if (!pirateAlerted && distanceToTile(mySprite, Math.floor(myEnemy.x / 16), Math.floor(myEnemy.y / 16)) < 420) {
        pirateAlerted = true
    }

    if (pirateAlerted) {
        myEnemy.follow(mySprite, 45)
    } else {
        myEnemy.setVelocity(0, 0)
    }
})

// Cargo is picked up on foot after talking to the trader.
sprites.onOverlap(SpriteKind.Sailor, SpriteKind.Cargo, function (walker, item) {
    collectCargo(item)
})

function completeLondonDelivery(): void {
    if (hasCargo && !sailorMode) {
        hasCargo = false
        info.changeScoreBy(50)
        game.splash("VICTORY!", "Cargo delivered. The Atlantic voyage is complete.")
        game.over(true)
    }
}

// Also check distance from the harbor so delivery is not missed
// if the sprites do not overlap.
sprites.onOverlap(SpriteKind.Player, SpriteKind.HomePort, function (player, port) {
    completeLondonDelivery()
})

// End the game when the player runs out of lives.
info.onLifeZero(function () {
    game.splash("VOYAGE LOST", "No lives remain. Your voyage is over.")
    game.over(false)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (player, pirate) {
    handlePirateCollision(player)
})

// A button: get off the ship, talk to the trader, or get back on.
function disembarkAtColonyDock(): void {
    sailorMode = true
    compassBoostTicks = 0
    setSailorTerrainMode(true)
    mySprite.setVelocity(0, 0)
    controller.moveSprite(mySprite, 0, 0)
    mySprite.setFlag(SpriteFlag.Invisible, true)
    // Move the pirate offshore while the player explores.
    myEnemy.setVelocity(0, 0)
    myEnemy.setPosition((DOCK_COL + 7) * 16 + 8, (DOCK_ROW - 4) * 16 + 8)
    pirateAlerted = false
    sailor = sprites.create(images.atlantic_trade_route_assets.sailor.clone(), SpriteKind.Sailor)
    sailor.z = 21
    sailor.setFlag(SpriteFlag.StayInScreen, false)
    sailor.setFlag(SpriteFlag.GhostThroughWalls, false)
    tiles.placeOnTile(sailor, tiles.getTileLocation(SAILOR_START_COL, SAILOR_START_ROW))
    controller.moveSprite(sailor, 70, 70)
    scene.cameraFollowSprite(sailor)
    game.showLongText("You have docked at the British Caribbean colony. Walk inland to the trader and press A to speak. The trader will release the cargo for your return voyage.", DialogLayout.Bottom)
}

function talkToColonyTrader(): void {
    if (!traderSpoken) {
        traderSpoken = true
        spawnCargoAtColony()
        game.showLongText("Colonial trader: These Caribbean goods are being sent to Britain. Under mercantilism, colonies supplied raw materials and bought goods from the mother country. Caribbean sugar plantations also relied on the forced labor of enslaved Africans. The crate is just outside the settlement. Collect it, return to your ship, and deliver it to London.", DialogLayout.Bottom)
        return
    }
    game.showLongText("Colonial trader: The cargo is ready. Take it back to London and complete the Atlantic trade voyage.", DialogLayout.Bottom)
}

function boardShipFromDock(): void {
    setSailorTerrainMode(false)
    sailor.destroy()
    sailorMode = false
    // Put the ship back on open water beside the dock before switching back to ship controls.
    tiles.placeOnTile(mySprite, tiles.getTileLocation(60, 72))
    mySprite.setFlag(SpriteFlag.Invisible, false)
    controller.moveSprite(mySprite, NORMAL_SHIP_SPEED, NORMAL_SHIP_SPEED)
    myEnemy.setFlag(SpriteFlag.Invisible, false)
    // Start the pirate timer after leaving the dock.
    pirateAlerted = false
    pirateWaitTicks = 40
    myEnemy.setVelocity(0, 0)
    scene.cameraFollowSprite(mySprite)
    const boardingNotice = hasCargo ? "Return to London with the cargo." : "The trader is waiting inland."
    game.splash("Back aboard!", boardingNotice)
}

controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (!sailorMode) {
        if (distanceToTile(mySprite, DOCK_COL, DOCK_ROW) <= 40) {
            disembarkAtColonyDock()
            return
        }
        game.splash("Find the colony dock", "Sail to the wooden pier and press A.")
        return
    }

    if (distanceToTile(sailor, COLONY_NPC_COL, COLONY_NPC_ROW) <= 40) {
        talkToColonyTrader()
        return
    }

    if (distanceToTile(sailor, DOCK_COL, DOCK_ROW) <= 24) {
        boardShipFromDock()
        return
    }

    game.splash("Explore the colony", "Find the trader or return to the dock.")
})

game.showLongText("Captain, sail from London to the British Caribbean colony. Use the arrow keys to steer. At the wooden pier, press A to go ashore. Walk inland, speak to the colonial trader with A, and collect the cargo crate for +10 points. Return to the pier and press A to board your ship. Sail back to London for +50 points and victory. Avoid the pirate ship: it starts chasing when your ship gets close, and each collision costs a life and drops carried cargo. Press B for a temporary compass speed boost. The pirate follows your ship when it gets close.", DialogLayout.Bottom)

controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (compassBoostTicks == 0 && !sailorMode) {
        compassBoostTicks = COMPASS_BOOST_DURATION_MS / 100
        controller.moveSprite(mySprite, COMPASS_BOOST_SPEED, COMPASS_BOOST_SPEED)
    }
})
