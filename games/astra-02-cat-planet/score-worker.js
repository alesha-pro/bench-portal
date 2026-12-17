import {soundtrack} from './score.js';
const track=soundtrack();
self.postMessage(track,[track.L.buffer,track.R.buffer]);
