// Shared by the new workflow checks. Firefox supports touch and the same
// viewport sizes, but Playwright does not expose mobile emulation in Firefox.
const name=process.argv[2]||'chromium';
if(!['chromium','webkit','firefox'].includes(name))throw Error('Unknown browser family');
const launch=()=>require('playwright')[name].launch({executablePath:process.env[name.toUpperCase()+'_PATH']||undefined});
module.exports={launch,mobile:name!=='firefox'};
