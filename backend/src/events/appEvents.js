const EventEmitter = require('events');

class AppEventEmitter extends EventEmitter {}

const appEvents = new AppEventEmitter();

// Event names:
// - service:added   { vehicleId, serviceRecord }
// - repair:added    { vehicleId, repairRecord }
// - reminder:due    { vehicleId, type, message, status }

module.exports = appEvents;
