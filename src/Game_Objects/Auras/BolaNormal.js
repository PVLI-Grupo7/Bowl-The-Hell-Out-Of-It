import BowlingBall from "../BowlingBall.js";
export default class NormalBall extends BowlingBall {

    constructor(scene, x, y, texture, frame, radius, skin) {

        super(scene, x, y, texture, frame, radius,2,3,0,skin);
    }

}