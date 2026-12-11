import Pin from "../Pin.js";
//Este pin simplemente vale más puntos al derribarlo
export default class GoldenPin extends Pin{
    constructor(scene,x,y,texture,witdh,height){
        super(scene, x, y, texture,witdh,height,null,1);

        this.score = this.score*3;
    }
}