// Authoritative scoring for the Milk Route simulation.
// This file runs only on the server (Vercel serverless function). The browser never sees this code.
// The scoring functions below are copied unchanged from the former client app.js.
// Supabase service-role key is read from the environment, never shipped to the browser.
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://orhcsrynrzorrnlupbih.supabase.co';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Scoring reads and writes this object. Every call is synchronous, so one request never interleaves with another.
let state = {};

const INITIAL_CASH=500000;
function clamp(value,min=0,max=100){return Math.max(min,Math.min(max,value))}
function initialChain(){return{milkVolume:6000,quality:92,cold:90,service:92,yield:96,reliability:91,waste:3,capitalFit:78,marketFit:76,riskFit:80,liquidShare:70,totalCollected:0,totalDelivered:0,totalRejected:0,totalSpoiled:0}}
const rounds=[
{eyebrow:'STAGE 01 · FARM GATE & COOPERATIVE',title:'Build the milk pool.',brief:'It is 5:00 AM in a Gujarat dairy village. Small and marginal producers bring cow and buffalo milk to the village dairy cooperative society. You must aggregate a dependable milk pool without weakening producer trust or the economics of procurement.',concept:'COOPERATIVE PROCUREMENT & PRODUCER INCENTIVES',learningTitle:'The supply chain begins with the farmer.',learning:'A dairy cooperative is not simply a collection counter. It links dispersed producers to an organised market. Transparent measurement, component-based pricing, reliable collection windows and producer services influence both milk availability and long-term member participation.',tags:['Village Dairy Cooperative Society','Fat and SNF based payment','Morning and evening collection','Producer trust'],lesson:'Procurement is a relationship and a capacity-planning problem. A higher procurement price may attract litres today, but transparent testing, dependable payment and animal-health support can sustain supply and quality over time.',reflection:'Would a price premium remain sustainable if productivity and milk quality did not improve?',decisions:[
{key:'payment',title:'01 · How will you pay producers?',question:'Choose the procurement incentive system.',options:[
{id:'component',title:'Transparent fat + SNF pricing',description:'Test each pour and calculate payment using measured milk components. Explain the rate openly to members.',effects:{cash:-6500,trust:8,quality:3,volume:200,service:2},tradeoff:'Higher measurement and administration cost, stronger transparency and quality incentives.'},
{id:'flat',title:'One flat rate per litre',description:'Pay the same rate regardless of fat and solids-not-fat variation. Simple to administer, weak quality signal.',effects:{cash:2500,trust:-8,quality:-3,volume:-250},tradeoff:'Saves administrative effort but can weaken incentives and member confidence.'},
{id:'volume',title:'Volume-linked bonus',description:'Pay an additional bonus for litres supplied, with limited differentiation by composition.',effects:{cash:-4500,trust:4,volume:600,quality:-2,waste:1},tradeoff:'Builds a larger pool quickly, but rewards volume more than composition.'}]},
{key:'collection',title:'02 · How will collection be organised?',question:'Design the village collection rhythm.',options:[
{id:'twoshift',title:'Timed morning and evening windows',description:'Align collection with milking cycles and publish the time window for each producer cluster.',effects:{cash:-2400,trust:4,service:7,cold:2,volume:100},tradeoff:'More disciplined coordination improves freshness and predictability.'},
{id:'single',title:'One broad collection window',description:'Keep the centre open for a long window and let producers arrive whenever convenient.',effects:{cash:1200,trust:-5,service:-8,cold:-4},tradeoff:'Lower scheduling effort, but milk waits longer and centre workload becomes uneven.'},
{id:'cluster',title:'Cluster-wise staggered slots',description:'Give hamlets and producer groups separate arrival windows to smooth the receiving workload.',effects:{cash:-1600,trust:2,service:5,reliability:3,volume:150},tradeoff:'Requires communication and discipline, but smooths arrivals and reduces queues.'}]},
{key:'support',title:'03 · Where will you invest in producers?',question:'Choose the support model for the next season.',options:[
{id:'services',title:'Veterinary, feed and extension calendar',description:'Coordinate animal-health visits, fodder advice and clean-milk practices through the society and union.',effects:{cash:-6000,trust:7,volume:220,quality:2,reliability:2},tradeoff:'An investment today that supports productivity, quality and member retention.'},
{id:'premium',title:'Short-term price premium',description:'Use a temporary price top-up to encourage more milk immediately.',effects:{cash:-4200,trust:4,volume:180},tradeoff:'Fast response, but the supply response may fade when the premium ends.'},
{id:'none',title:'Hold back on producer services',description:'Retain cash and rely on existing farmer practices and market incentives.',effects:{cash:3500,trust:-7,volume:-180,quality:-2},tradeoff:'Protects short-term liquidity but leaves structural supply and quality issues untouched.'}]}
]},
{eyebrow:'STAGE 02 · TESTING, HYGIENE & CHILLING',title:'Protect the milk at source.',brief:'The pooled milk is now at the village society. Raw milk is perishable. Your decisions on representative sampling, equipment hygiene and bulk milk cooler capacity determine whether quality is preserved before the tanker arrives.',concept:'QUALITY ASSURANCE, COLD CHAIN & CAPACITY',learningTitle:'Quality cannot be added back later.',learning:'Milk is sampled and tested at collection, commonly for composition such as fat and SNF, with additional checks when required. Milk needs prompt chilling. Bulk Milk Coolers are generally operated around 4°C or colder, and equipment must be cleaned after collection and dispatch.',tags:['Representative sampling','Fat / SNF and adulterant checks','Bulk Milk Cooler (BMC)','4°C cold-chain discipline','Cleaning and sanitation'],lesson:'Quality is designed into the process. Testing detects problems, chilling slows deterioration, and cleaning prevents contamination between collection cycles. A BMC is a capacity and reliability investment, not just a tank purchase.',reflection:'When does extra BMC capacity create resilience, and when does it become underutilised capital?',decisions:[
{key:'testing',title:'01 · What testing protocol will you use?',question:'Balance detection confidence and operating cost.',options:[
{id:'full',title:'Standardised testing at every pour',description:'Record quantity and composition for each member, with risk-based checks for adulteration and quality concerns.',effects:{cash:-3800,quality:8,trust:3,reliability:3},tradeoff:'Higher test discipline and traceability, with additional time and consumables.'},
{id:'pooled',title:'Test pooled milk only',description:'Rely on a composite sample after collection rather than testing each producer pour.',effects:{cash:-900,quality:2,trust:-1,reliability:-2},tradeoff:'Faster at the counter, but individual quality variation is harder to identify.'},
{id:'visual',title:'Visual and smell checks only',description:'Use basic sensory inspection and minimal measurement to keep queues short.',effects:{cash:1400,quality:-12,trust:-3,reliability:-7},tradeoff:'Lowest immediate effort, but misses composition and less visible quality problems.'}]},
{key:'cooling',title:'02 · How will you protect temperature?',question:'Choose the chilling and storage arrangement.',options:[
{id:'rightsize',title:'Right-sized BMC with dispatch discipline',description:'Match BMC capacity to the milk pool, cool promptly towards 4°C and schedule tanker collection.',effects:{cash:-8500,cold:10,quality:3,service:2,reliability:4},tradeoff:'Capital and energy cost in exchange for better preservation and scheduling flexibility.'},
{id:'shared',title:'Use a nearby shared chilling centre',description:'Avoid buying equipment, but coordinate delivery slots and distance to the shared centre.',effects:{cash:-1500,cold:-3,service:-2,reliability:-1},tradeoff:'Lower fixed investment, greater dependence on distance and shared capacity.'},
{id:'ambient',title:'Continue with cans and delayed dispatch',description:'Retain the current low-capital arrangement even when collection volume increases.',effects:{cash:1000,cold:-13,quality:-7,service:-3},tradeoff:'Saves investment but increases time-temperature exposure.'}]},
{key:'hygiene',title:'03 · How will the centre reset between cycles?',question:'Select the sanitation control.',options:[
{id:'cip',title:'Documented cleaning with verification',description:'Use a defined cleaning sequence for cans, pipelines and the BMC, with checks before the next lot.',effects:{cash:-2800,quality:6,reliability:5,trust:1},tradeoff:'More labour and discipline, lower contamination risk and better process repeatability.'},
{id:'manual',title:'Manual cleaning checklist',description:'Use a written checklist and visual supervisor sign-off for each collection cycle.',effects:{cash:-700,quality:2,reliability:1},tradeoff:'Affordable control, but consistency depends on training and supervision.'},
{id:'rush',title:'Rushed rinse to save turnaround time',description:'Shorten the clean-down period and skip verification when the centre is busy.',effects:{cash:1400,quality:-10,reliability:-9},tradeoff:'Appears faster, but transfers hidden quality and contamination risk downstream.'}]}
]},
{eyebrow:'STAGE 03 · ROUTE COLLECTION & LINE HAUL',title:'Move the milk before time wins.',brief:'The village milk pool must reach the chilling centre or dairy dock. Several villages feed one network. Vehicle capacity, route sequence, road conditions and pickup timing determine cost per litre and temperature exposure.',concept:'VEHICLE ROUTING, FLEET UTILISATION & MILK RUNS',learningTitle:'A short route is not always an efficient route.',learning:'Milk collection is a time-window routing problem. The planner must balance litres per stop, road distance, pickup time, vehicle capacity, tanker insulation, traffic and the need to return to the plant on schedule.',tags:['Milk-run route design','Vehicle capacity utilisation','Insulated road tanker','Dispatch windows','Cost per litre'],lesson:'Optimising only kilometres can be misleading. The right route balances litres collected, pickup windows, vehicle capacity, travel time and product temperature. Overloading may reduce trips but increases quality, safety and service risks.',reflection:'Which route is actually efficient when litres per stop, waiting time and temperature exposure are included?',decisions:[
{key:'routing',title:'01 · How will you sequence village pickups?',question:'Choose the route-planning logic.',options:[
{id:'milk_run',title:'Clustered milk-run by volume and time',description:'Group nearby societies, sequence stops around their collection windows and balance litres against travel time.',effects:{cash:-4200,service:9,cold:2,reliability:4},tradeoff:'Requires planning data, but improves route productivity and schedule reliability.'},
{id:'shortest',title:'Shortest-distance route',description:'Choose the route with the fewest kilometres, without fully considering the volume at each stop.',effects:{cash:-800,service:-5,reliability:-2},tradeoff:'Easy to understand, but distance alone ignores waiting time and vehicle utilisation.'},
{id:'fixed',title:'Keep the same fixed route every day',description:'Use an established sequence even when village volumes and road conditions change.',effects:{cash:-1800,service:-3,reliability:-2},tradeoff:'Operationally simple, but less responsive to variable milk flows.'}]},
{key:'fleet',title:'02 · What fleet will you deploy?',question:'Match vehicle design to the milk and route.',options:[
{id:'insulated',title:'Capacity-matched insulated tanker',description:'Use a suitable food-grade insulated tanker for chilled milk and keep loads within rated capacity.',effects:{cash:-5500,cold:8,service:6,quality:2,reliability:4},tradeoff:'Higher deployment cost, stronger temperature control and fewer handling points.'},
{id:'overload',title:'Overload the available vehicle',description:'Carry more than the planned load to reduce the number of trips.',effects:{cash:1600,cold:-12,quality:-4,service:-6,reliability:-7},tradeoff:'Reduces apparent transport cost but creates quality, delay and compliance exposure.'},
{id:'small',title:'Run additional small collection trips',description:'Use smaller vehicles or cans for more frequent trips to the chilling point.',effects:{cash:-6500,cold:5,service:3,reliability:2},tradeoff:'More trips and handling cost, but can protect pickup timing where tanker access is limited.'}]},
{key:'dispatch',title:'03 · When will you dispatch?',question:'Choose the control-tower rule.',options:[
{id:'windows',title:'Dispatch against pickup time windows',description:'Release vehicles according to centre readiness, route cut-off times and plant receiving slots.',effects:{cash:-1800,service:5,cold:4,reliability:3},tradeoff:'Needs coordination across centres, transporters and the receiving dock.'},
{id:'fill',title:'Wait until the tanker is completely full',description:'Prioritise load factor, even when an early collection centre has already completed its pour.',effects:{cash:1400,service:-6,cold:-7},tradeoff:'Improves apparent utilisation but increases waiting and temperature exposure.'},
{id:'live',title:'Use live dispatch and route exception control',description:'Track collection completion and re-sequence pickups when delay, road closure or volume changes occur.',effects:{cash:-3500,service:9,reliability:6,cold:2},tradeoff:'Requires information and dispatcher capability, but improves recovery from disruptions.'}]}
]},
{eyebrow:'STAGE 04 · DAIRY PLANT OPERATIONS',title:'Turn raw milk into saleable product.',brief:'The milk reaches the union plant. The dock must receive and test the tanker, production must be scheduled against demand, and the plant must protect process safety while managing throughput, yield, changeovers and maintenance.',concept:'PROCESS CAPACITY, PRODUCTION PLANNING & MAINTENANCE',learningTitle:'The plant is a system of linked capacity constraints.',learning:'A dairy plant receives and tests raw milk before processing. Production planning balances liquid milk and value-added products, line capacity, changeover time, utilities, maintenance, cleaning and dispatch commitments. Pasteurisation is a validated food-safety control, not a discretionary cost-saving lever. An illustrative HTST condition is at least 72°C for 15 seconds, followed by immediate cooling to 4°C or less, or another validated equivalent.',tags:['Receiving dock and acceptance','Bottleneck and line utilisation','Production sequencing','Preventive maintenance','Validated pasteurisation'],lesson:'High utilisation is not automatically high performance. A plant needs planned maintenance, safe process controls, realistic capacity buffers and a product mix aligned with market demand. In this simulation, validated pasteurisation is mandatory in every option.',reflection:'How should a plant balance line utilisation, changeover losses and a maintenance buffer?',decisions:[
{key:'mix',title:'01 · What product portfolio will you schedule?',question:'Allocate the day-shift milk volume across the portfolio.',options:[
{id:'balanced',title:'Balanced liquid and value-added portfolio',description:'Protect core liquid milk commitments while allocating planned volume to dahi, paneer or other products.',effects:{cash:-3500,yield:6,service:2,reliability:2},tradeoff:'Balances demand coverage and value addition, with more planning complexity.'},
{id:'liquid',title:'Maximise liquid milk throughput',description:'Prioritise the high-volume liquid milk line and keep the product mix simple.',effects:{cash:1200,yield:-1,service:5},tradeoff:'Supports immediate retail demand and fewer changeovers, but limits value addition.'},
{id:'value',title:'Push high-margin value-added products',description:'Shift a larger share of milk to products with higher processing and packaging requirements.',effects:{cash:-7500,yield:8,service:-3,reliability:2},tradeoff:'Potentially stronger value capture, but more process and market-planning risk.'}]},
{key:'schedule',title:'02 · How will you sequence production?',question:'Choose the line scheduling approach.',options:[
{id:'campaign',title:'Campaign-based sequencing',description:'Group similar products and package formats to reduce avoidable cleaning and changeover time.',effects:{cash:-1600,yield:5,reliability:3,service:2},tradeoff:'Requires a sound demand plan, but protects usable line time.'},
{id:'frequent',title:'Frequent small changeovers',description:'Switch products frequently to react to each individual order.',effects:{cash:-4200,yield:-4,reliability:-2,service:2},tradeoff:'More responsive in theory, but consumes capacity in changeovers and cleaning.'},
{id:'full',title:'Run at maximum utilisation with no buffer',description:'Keep the line continuously loaded and defer planned slack between production runs.',effects:{cash:1000,yield:-7,reliability:-8},tradeoff:'Maximises scheduled hours, but leaves little resilience for failures or cleaning.'}]},
{key:'maintenance',title:'03 · How will you protect plant reliability?',question:'Select the maintenance and process-assurance strategy.',options:[
{id:'pm',title:'Preventive maintenance and HTST verification',description:'Plan critical equipment maintenance, instrument checks and validated pasteurisation records before dispatch.',effects:{cash:-4800,quality:4,reliability:8,yield:3},tradeoff:'Uses planned time and budget to reduce unplanned downtime and process risk.'},
{id:'defer',title:'Defer maintenance until a failure occurs',description:'Keep equipment running and use the maintenance budget only when breakdowns happen.',effects:{cash:3800,quality:-4,reliability:-10,yield:-6},tradeoff:'Saves cash immediately, but increases the likelihood and cost of an unplanned stop.'},
{id:'cover',title:'Arrange emergency maintenance cover',description:'Keep a standby service arrangement and respond after a problem is detected.',effects:{cash:-6500,reliability:4,yield:1},tradeoff:'Faster recovery, but typically more expensive than planned preventive work.'}]}
]},
{eyebrow:'STAGE 05 · MARKET DISTRIBUTION & CUSTOMER SERVICE',title:'Complete the last mile.',brief:'Finished milk and dairy products must reach distributors and retailers at the right time, in the right quantity and within the required temperature and shelf-life conditions. Demand, inventory and delivery decisions now determine whether the value created upstream is realised.',concept:'DEMAND FORECASTING, INVENTORY & COLD-CHAIN DISTRIBUTION',learningTitle:'The chain only succeeds when customers receive the product.',learning:'Demand is uncertain and milk is perishable. Forecasting, product allocation, shelf-life management, FEFO dispatch, route frequency, retailer service and returns determine availability, waste and customer trust.',tags:['Demand forecasting','Inventory and safety stock','FEFO and shelf life','Distributor service','Last-mile cold chain'],lesson:'The last mile closes the operating loop. Over-forecasting creates expiry and returns, under-forecasting creates stockouts, and weak temperature control can destroy quality after the plant has done everything right.',reflection:'How do forecast error, FEFO discipline and cold-chain execution combine to create stockouts or returns?',decisions:[
{key:'forecast',title:'01 · How will you forecast market demand?',question:'Select a demand-planning method for the festival period.',options:[
{id:'rolling',title:'Rolling forecast using retailer signals',description:'Combine recent sales, distributor orders, festival calendar and local demand information.',effects:{cash:-2400,service:8,reliability:3,waste:-3},tradeoff:'Needs data discipline, but responds better to changing demand.'},
{id:'naive',title:'Repeat demand from the previous week',description:'Use the previous period as the forecast without adjusting for events or market signals.',effects:{cash:700,service:-4,waste:5},tradeoff:'Simple and cheap, but ignores trend and seasonal changes.'},
{id:'over',title:'Produce a large festival buffer',description:'Push extra product into the channel to avoid visible stockouts.',effects:{cash:-5500,service:3,waste:8},tradeoff:'Can improve availability, but excess stock can expire or return.'}]},
{key:'inventory',title:'02 · How will you rotate inventory?',question:'Protect freshness and shelf life across the channel.',options:[
{id:'fefo',title:'FEFO: earliest expiry dispatched first',description:'Use batch and expiry data to allocate older eligible stock to the next suitable delivery.',effects:{cash:-1600,waste:-8,service:4,quality:2},tradeoff:'Needs batch visibility and discipline, but reduces avoidable expiry.'},
{id:'fifo',title:'FIFO: first received, first dispatched',description:'Rotate by receipt date, without fully prioritising the earliest expiry date.',effects:{cash:-300,waste:2,service:1},tradeoff:'Easy to administer, but receipt order may not match shelf-life risk.'},
{id:'push',title:'Push stock to distributors',description:'Prioritise dispatch volume and let downstream partners manage ageing stock.',effects:{cash:1000,waste:10,quality:-4,trust:-2},tradeoff:'Improves plant dispatch numbers, but may transfer inventory risk to the channel.'}]},
{key:'delivery',title:'03 · How will you serve the market?',question:'Choose the last-mile distribution model.',options:[
{id:'cold',title:'Zoned cold-chain dispatch',description:'Plan distributor routes by demand density, delivery windows and temperature-sensitive handling.',effects:{cash:-4200,service:9,cold:3,reliability:3,waste:-2},tradeoff:'Higher logistics discipline and cost, stronger product integrity and service.'},
{id:'cheap',title:'Lowest-cost mixed transport',description:'Select transport primarily by trip cost, with less control over route temperature exposure.',effects:{cash:1800,service:-9,cold:-8,quality:-3},tradeoff:'Cuts immediate cost but can damage service and cold-chain performance.'},
{id:'split',title:'Split deliveries for priority outlets',description:'Protect key retailers with smaller, more frequent deliveries and explicit service windows.',effects:{cash:-3000,service:6,reliability:2,waste:-2},tradeoff:'Raises delivery complexity but protects high-priority customer commitments.'}]}
]}
];
function calculateDecision(){
 const round=rounds[state.round-1],v=state.choices,chain=state.chain||initialChain();
 const effects=state.event&&Number(state.event.round)===Number(state.round)?(state.event.effects||{}):{};
 const inputMilk=Math.max(0,Number(chain.milkVolume)||0);
 let collected=inputMilk,rejected=0,held=0,spoiled=0,delivered=0,onTime=0,profit=0;
 const selectedInputs=[];
 const addEffects=()=>{chain.quality=clamp(chain.quality+Number(effects.quality||0));chain.cold=clamp(chain.cold+Number(effects.cold||0));chain.reliability=clamp(chain.reliability+Number(effects.reliability||0));chain.waste=clamp(chain.waste+Number(effects.waste||0),0,50);profit+=Number(effects.cash||0)};
 addEffects();
 if(state.round===1){
  const groups=['buffalo','smallCow','remote'];
  const litres=groups.map(k=>Math.max(0,Number(v[k+'Litres']??0)));
  const rates=groups.map(k=>Math.max(0,Number(v[k+'Rate']??0)));
  const requested=litres.reduce((a,b)=>a+b,0),capacity=Math.max(1,Number(v.societyCapacity??7000));
  collected=Math.min(requested+Number(effects.volume||0),capacity);
  rejected=Math.max(0,requested+Number(effects.volume||0)-collected);
  const weightedBill=groups.reduce((sum,k,i)=>sum+litres[i]*rates[i],0);
  const avgRate=requested?weightedBill/requested:0;
  const buffaloShare=requested?litres[0]/requested:0;
  const remoteShare=requested?litres[2]/requested:0;
  const support=Math.max(0,Number(v.supportInvestment||0));
  state.trust=clamp(state.trust+(avgRate-34)*1.1+Math.min(8,support/5000)-Math.max(0,0.12-remoteShare)*22);
  chain.quality=clamp(chain.quality+(buffaloShare-.35)*8+(support/60000)*3);
  chain.service=clamp(chain.service+(collected/Math.max(1,requested)*100-90)*.12);
  chain.reliability=clamp(chain.reliability+(collected>=requested?3:-5));
  chain.capitalFit=clamp(chain.capitalFit+8-Math.abs(avgRate-34)*1.6-support/12000-Math.max(0,requested-capacity)*.01);
  chain.riskFit=clamp(chain.riskFit+4-Math.max(0,requested-capacity)*.012);
  delivered=collected;
  chain.milkVolume=delivered;
  const acceptedBill=groups.reduce((sum,k,i)=>sum+Math.min(litres[i],requested?collected*litres[i]/requested:0)*rates[i],0);
  profit=Math.round(delivered*(42-avgRate)-support*.45-6500+profit);
  selectedInputs.push('Buffalo offer '+litres[0].toLocaleString('en-IN')+' L at ₹'+rates[0]+'/L','Small cow offer '+litres[1].toLocaleString('en-IN')+' L at ₹'+rates[1]+'/L','Remote offer '+litres[2].toLocaleString('en-IN')+' L at ₹'+rates[2]+'/L','Producer service budget ₹'+support.toLocaleString('en-IN'),'Estimated procurement bill ₹'+Math.round(acceptedBill).toLocaleString('en-IN'));
  chain.totalCollected=collected;
 }
 if(state.round===2){
  const lotInfo=[{id:'A',share:.40,risk:1.0,test:'routine'},{id:'B',share:.35,risk:6.5,test:'acidity'},{id:'C',share:.25,risk:16,test:'antibiotic'}];
  let accepted=0,testingCost=0,unsafeRelease=0;
  for(const lot of lotInfo){
   const volume=Math.round(inputMilk*lot.share),action=v['lot'+lot.id+'Action']||'hold',test=v['lot'+lot.id+'Test']||'none';
   const cost=test==='none'?0:test==='routine'?700:test==='acidity'?1500:test==='antibiotic'?2200:1300;
   const funded=cost===0||Number(v.qualityTestingBudget||0)>=testingCost+cost;
   if(funded)testingCost+=cost;
   const testEffective=funded&&(test===lot.test||test==='routine'&&lot.id==='A');
   if(action==='reject'){rejected+=volume;selectedInputs.push('Lot '+lot.id+': rejected');}
   else if(action==='hold'){held+=volume;selectedInputs.push('Lot '+lot.id+': held for confirmation');}
   else{
    accepted+=volume;selectedInputs.push('Lot '+lot.id+': released after '+(testEffective?test:'no effective confirmatory test'));
    if(lot.risk>1&&!testEffective)unsafeRelease+=lot.risk;
   }
  }
  const temp=Number(v.coolingTarget??4),tempPenalty=Math.max(0,temp-4);
  const qualityPenalty=unsafeRelease*0.45+tempPenalty*2;
  chain.quality=clamp(chain.quality+6-(unsafeRelease*.55)-tempPenalty*2);
  chain.cold=clamp(chain.cold+8-tempPenalty*12);
  chain.reliability=clamp(chain.reliability+(testingCost>0?4:0)-unsafeRelease*.25);
  chain.capitalFit=clamp(chain.capitalFit+5-testingCost/2500-tempPenalty*1.5);
  const coolingLoss=Math.round(accepted*clamp(tempPenalty*.025+Math.max(0,85-chain.cold)*.0015,0,.18));
  spoiled=coolingLoss;
  delivered=Math.max(0,accepted-coolingLoss);
  chain.milkVolume=delivered;
  profit=Math.round(delivered*2.7-testingCost-Number(v.qualityTestingBudget||0)*.1-Math.max(0,4-temp)*350+profit);
  selectedInputs.push('Laboratory spend ₹'+testingCost.toLocaleString('en-IN'),'BMC target '+temp+'°C','Unfunded / missed test risk '+Math.round(qualityPenalty));
 }
 if(state.round===3){
  const routes=[{key:'north',cap:2600,km:35,stops:3},{key:'river',cap:2200,km:48,stops:4},{key:'remoteRoute',cap:1800,km:68,stops:5}];
  let routed=0,routeCost=0,lateLoss=0,routeOnTime=0;
  for(const route of routes){
   const volume=Math.max(0,Number(v[route.key+'Volume']||0));
   const vehicle=v[route.key+'Vehicle']||'insulated',departure=v[route.key+'Departure']||'06:00';
   const vehicleCapacity=vehicle==='insulated'?route.cap:vehicle==='contract'?route.cap*.9:route.cap*.58;
   const loaded=Math.min(volume,vehicleCapacity);
   const overload=Math.max(0,volume-loaded);rejected+=overload;
   const lateHours=Math.max(0,Number(departure.slice(0,2))-6);
   const handlingLoss=vehicle==='cans'?.035:vehicle==='contract'?.018:.008;
   const timeLoss=clamp(lateHours*.018+Math.max(0,route.km-50)*.0008,0,.12);
   const loss=Math.round(loaded*(handlingLoss+timeLoss));
   lateLoss+=loss;routed+=Math.max(0,loaded-loss);
   if(lateHours===0)routeOnTime+=Math.max(0,loaded-loss);
   routeCost+=route.km*(vehicle==='contract'?105:vehicle==='cans'?65:82)+route.stops*260;
   selectedInputs.push(route.key+' route '+volume.toLocaleString('en-IN')+' L · '+vehicle+' · '+departure);
  }
  const unallocated=Math.max(0,inputMilk-routes.reduce((sum,r)=>sum+Number(v[r.key+'Volume']||0),0));
  rejected+=unallocated;spoiled=lateLoss;delivered=routed;
  const routeCoverage=inputMilk?routed/inputMilk*100:0;
  chain.service=clamp(chain.service+(routeCoverage-92)*.3);
  chain.cold=clamp(chain.cold-(lateLoss/Math.max(1,inputMilk))*100*.4);
  chain.reliability=clamp(chain.reliability+(routeOnTime/Math.max(1,routed)*100-85)*.18);
  chain.capitalFit=clamp(chain.capitalFit+6-routes.filter(r=>Number(v[r.key+'Volume']||0)>0).length*1.2-routeCost/1200);
  chain.riskFit=clamp(chain.riskFit+5-(unallocated/Math.max(1,inputMilk))*100*.22);
  chain.milkVolume=delivered;
  profit=Math.round(delivered*1.75-routeCost-4200+profit);
  selectedInputs.push('Total route allocation '+routes.reduce((sum,r)=>sum+Number(v[r.key+'Volume']||0),0).toLocaleString('en-IN')+' L','Unallocated / overload '+(unallocated+rejected-unallocated).toLocaleString('en-IN')+' L');
 }
 if(state.round===4){
  const products=[{key:'liquidMilk',margin:2.8,yield:.99},{key:'dahi',margin:3.8,yield:.975},{key:'paneer',margin:5.1,yield:.94}];
  const planned=products.reduce((sum,p)=>sum+Math.max(0,Number(v[p.key]||0)),0);
  const processCapacity=6500,processInput=Math.min(inputMilk,planned,processCapacity);
  const overflow=Math.max(0,planned-Math.min(inputMilk,processCapacity));
  rejected=Math.max(0,inputMilk-processCapacity);
  const ratio=planned?Math.min(1,processInput/planned):0;
  let output=0,contribution=0;
  products.forEach(p=>{const amount=Math.max(0,Number(v[p.key]||0))*ratio;output+=amount*p.yield;contribution+=amount*p.margin;selectedInputs.push(p.key+' scheduled '+Math.round(amount).toLocaleString('en-IN')+' L')});
  const maintenance=Number(v.maintenanceMinutes||0),cip=Number(v.cipMinutes||0),changes=Number(v.changeovers||0);
  const schedulePenalty=Math.max(0,60-maintenance)*.00045+Math.max(0,60-cip)*.0006+Math.max(0,changes-3)*.012;
  spoiled=Math.round(processInput-output+Math.min(inputMilk,overflow)*.025);
  delivered=Math.max(0,Math.round(output*(1-schedulePenalty)*clamp(100+Number(effects.yield||0),70,110)/100));
  chain.yield=clamp(processInput?delivered/processInput*100:0);
  chain.quality=clamp(chain.quality+(cip>=60?3:-7)+(maintenance>=45?2:-4));
  chain.reliability=clamp(chain.reliability+(maintenance-45)*.12+(cip-60)*.1-changes*1.5);
  chain.marketFit=clamp(chain.marketFit+8-Math.abs((Number(v.paneer)||0)/Math.max(1,planned)*100-15)*.22);
  chain.capitalFit=clamp(chain.capitalFit+6-Math.abs(planned-inputMilk)*.012-changes*1.2);
  chain.waste=clamp(chain.waste+(overflow/Math.max(1,inputMilk))*15+schedulePenalty*100);
  chain.milkVolume=delivered;
  profit=Math.round(contribution-maintenance*18-cip*14-changes*850-5000+profit);
  selectedInputs.push('Total schedule '+planned.toLocaleString('en-IN')+' L against '+inputMilk.toLocaleString('en-IN')+' L available','Maintenance '+maintenance+' min · CIP '+cip+' min · changeovers '+changes,'Unused / overbooked allocation '+Math.round(Math.abs(inputMilk-planned)).toLocaleString('en-IN')+' L');
 }
 if(state.round===5){
  const channels=[{key:'kirana',demand:2200,margin:8.2},{key:'modernTrade',demand:1800,margin:7.2},{key:'institutions',demand:1400,margin:6.2},{key:'ruralRetail',demand:900,margin:7.0}];
  const premium=Number(v.retailPremium??3),priceFactor=clamp(1-Math.max(0,premium-3)*.018,.76,1.05);
  const fefo=Number(v.fefoCompliance??90),cold=Number(v.coldChainCoverage??90),buffer=Number(v.inventoryBuffer??8);
  let totalAllocated=0,fulfilled=0,revenue=0,unsold=0,shortage=0;
  channels.forEach(c=>{
   const planned=Math.max(0,Number(v[c.key+'Allocation']||0)),demand=c.demand*priceFactor,served=Math.min(planned,demand);
   totalAllocated+=planned;fulfilled+=served;unsold+=Math.max(0,planned-served);shortage+=Math.max(0,demand-served);
   revenue+=served*(c.margin+premium);selectedInputs.push(c.key+' allocation '+planned.toLocaleString('en-IN')+' L against demand '+Math.round(demand).toLocaleString('en-IN')+' L');
  });
  const allocationExcess=Math.max(0,totalAllocated-inputMilk);
  rejected=allocationExcess;spoiled=Math.round(unsold*(1-fefo/100*.75)+unsold*Math.max(0,buffer-10)*.006+fulfilled*Math.max(0,85-chain.cold)*.001);
  delivered=Math.max(0,Math.round(fulfilled));
  chain.service=clamp(fulfilled/Math.max(1,channels.reduce((sum,c)=>sum+c.demand*priceFactor,0))*100);
  chain.cold=clamp(chain.cold+(cold-85)*.18);
  chain.waste=clamp(chain.waste+(unsold/Math.max(1,inputMilk))*100*.7+(100-fefo)*.025+Math.max(0,buffer-10)*.2,0,50);
  chain.marketFit=clamp(chain.marketFit+10-Math.abs(totalAllocated-inputMilk)*.009-Math.abs(premium-3)*1.5);
  chain.riskFit=clamp(chain.riskFit+(fefo-80)*.08+(cold-80)*.08-Math.max(0,buffer-15)*.3);
  chain.milkVolume=delivered;chain.totalDelivered=delivered;
  profit=Math.round(revenue-spoiled*3-cold*48-buffer*180-7000+profit);
  selectedInputs.push('Total channel allocation '+totalAllocated.toLocaleString('en-IN')+' L','Demand fulfilled '+delivered.toLocaleString('en-IN')+' L','Unsold / expiry exposure '+spoiled.toLocaleString('en-IN')+' L');
 }
 onTime=Math.round(delivered*chain.service/100);
 if(effects.service)chain.service=clamp(chain.service+Number(effects.service));
 if(state.round!==4&&effects.yield)chain.yield=clamp(chain.yield+Number(effects.yield));
 if(state.round===1){chain.totalRejected=rejected}else chain.totalRejected=Number(chain.totalRejected||0)+rejected;
 chain.totalSpoiled=Number(chain.totalSpoiled||0)+spoiled;
 state.cash=Math.max(0,state.cash+profit);
 const prediction={volume:state.prediction.volume===''?null:Number(state.prediction.volume),cash:state.prediction.cash===''?null:Number(state.prediction.cash)};
 const final=calculateFinalPerformance();
 return{round:state.round,collected,delivered,rejected,held,spoiled,onTime,profit,event:state.event?.title||'Normal operations',concept:round.concept,selectedInputs,inputs:{...v},rationale:state.rationale||'',prediction,lesson:round.lesson,opsScore:final.opsScore,strategyScore:final.strategyScore,cpi:final.cpi,metrics:{quality:chain.quality,cold:chain.cold,service:chain.service,yield:chain.yield,reliability:chain.reliability,waste:chain.waste,capitalFit:chain.capitalFit,marketFit:chain.marketFit,riskFit:chain.riskFit},chain:{...chain}};
}
function calculateFinalPerformance(chainArg,cashArg,trustArg){
 const chain=chainArg||state.chain||initialChain(),cash=cashArg==null?state.cash:cashArg,trust=trustArg==null?state.trust:trustArg;
 const operationalMetrics=[
  ['Milk quality & acceptance',clamp(Math.round(chain.quality)),12,'operations'],
  ['Cold-chain integrity',clamp(Math.round(chain.cold)),12,'operations'],
  ['On-time service',clamp(Math.round(chain.service)),12,'operations'],
  ['Processing yield & waste',clamp(Math.round(chain.yield*.7+(100-chain.waste)*.3)),12,'operations'],
  ['Asset and network reliability',clamp(Math.round(chain.reliability)),12,'operations']
 ];
 const financial=clamp(Math.round(70+(cash-INITIAL_CASH)/25000));
 const strategicMetrics=[
  ['Producer and channel value',clamp(Math.round(trust)),10,'strategy'],
  ['Unit economics',financial,10,'strategy'],
  ['Capacity and capital alignment',clamp(Math.round(chain.capitalFit)),8,'strategy'],
  ['Market and product fit',clamp(Math.round(chain.marketFit)),7,'strategy'],
  ['Risk and resilience',clamp(Math.round(chain.riskFit*.65+chain.reliability*.2+chain.cold*.15)),5,'strategy']
 ];
 const metrics=[...operationalMetrics,...strategicMetrics];
 const operationsPoints=operationalMetrics.reduce((sum,m)=>sum+m[1]*m[2],0);
 const strategyPoints=strategicMetrics.reduce((sum,m)=>sum+m[1]*m[2],0);
 const opsScore=Math.round(operationsPoints/60),strategyScore=Math.round(strategyPoints/40);
 const cpi=Math.round(opsScore*.6+strategyScore*.4);
 return{metrics,cpi,opsScore,strategyScore,totalDelivered:chain.totalDelivered||0,totalCollected:chain.totalCollected||0,totalRejected:chain.totalRejected||0,totalSpoiled:chain.totalSpoiled||0,farmer:trust,chain:{...chain}};
}
function calculateStoredTeamPerformance(team){
 const decisions=team.decisions||{},ledger=Array.isArray(decisions.ledger)?decisions.ledger:[1,2,3,4,5].map(r=>decisions[String(r)]).filter(x=>x&&typeof x.profit==='number');
 const chain=decisions.chain||initialChain();
 if(!chain.totalDelivered){chain.totalDelivered=ledger.reduce((sum,x)=>sum+(Number(x.round)===5?Number(x.delivered||0):0),0);chain.totalCollected=ledger.reduce((sum,x)=>sum+(Number(x.round)===1?Number(x.collected||0):0),0);chain.totalRejected=ledger.reduce((sum,x)=>sum+Number(x.rejected||0),0);chain.totalSpoiled=ledger.reduce((sum,x)=>sum+Number(x.spoiled||0),0)}
 const perf=calculateFinalPerformance(chain,Number(team.cash||INITIAL_CASH),Number(team.trust||76));
 return{ledger,roundsDone:ledger.length,totalProfit:ledger.reduce((sum,x)=>sum+Number(x.profit||0),0),totalCollected:perf.totalCollected,totalDelivered:perf.totalDelivered,totalRejected:perf.totalRejected,metrics:perf.metrics,cpi:perf.cpi,opsScore:perf.opsScore,strategyScore:perf.strategyScore,finalCash:Number(team.cash||0),trust:Number(team.trust||0),quality:chain.quality,cold:chain.cold,service:chain.service,waste:chain.waste};
}

// Runs one stage of the simulation. Round 1 always starts from the server's own opening position,
// so a client cannot seed a stronger starting chain or balance.
function runRound(input){
  const first = !input.ledger || input.ledger.length === 0;
  state = {
    round: input.round,
    choices: input.choices,
    chain: first ? initialChain() : input.chain,
    cash: first ? INITIAL_CASH : input.cash,
    trust: first ? 76 : input.trust,
    event: input.event,
    prediction: input.prediction,
    rationale: input.rationale,
    ledger: input.ledger || []
  };
  const row = calculateDecision();
  const ledger = [...state.ledger, row];
  return {
    row,
    ledger,
    chain: state.chain,
    cash: state.cash,
    trust: state.trust,
    finalPerformance: calculateFinalPerformance(state.chain, state.cash, state.trust),
    storedPerformance: calculateStoredTeamPerformance({ cash: state.cash, trust: state.trust, decisions: { ledger, chain: state.chain } })
  };
}

function sanitiseChoices(raw){
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [key, value] of Object.entries(raw).slice(0, 200)) {
    if (typeof key !== 'string' || key.length > 80) continue;
    if (typeof value === 'number' && Number.isFinite(value)) out[key] = value;
    else if (typeof value === 'string') out[key] = value.slice(0, 200);
  }
  return out;
}

function json(res, status, payload){
  res.status(status).json(payload);
}

module.exports = async function handler(req, res){
  if (req.method !== 'POST') return json(res, 405, { error: 'Use POST.' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return json(res, 400, { error: 'Invalid JSON.' }); } }
  body = body || {};

  const choices = sanitiseChoices(body.choices);
  const rationale = String(body.rationale || '').trim().slice(0, 1200);
  const prediction = {
    volume: String(body.prediction?.volume ?? ''),
    cash: String(body.prediction?.cash ?? '')
  };
  if (rationale.length < 25) return json(res, 400, { error: 'Add a short team rationale of at least 25 characters.' });
  if (prediction.volume === '' || prediction.cash === '') return json(res, 400, { error: 'Enter your predicted output and cash impact.' });

  // Demo mode: no database, nothing is saved or ranked. The client supplies its own state.
  if (body.demo) {
    const s = body.demoState || {};
    const result = runRound({
      round: Math.min(5, Math.max(1, Number(s.round) || 1)),
      choices,
      chain: s.chain || initialChain(),
      cash: Number(s.cash ?? INITIAL_CASH),
      trust: Number(s.trust ?? 76),
      event: s.event || null,
      prediction,
      rationale,
      ledger: Array.isArray(s.ledger) ? s.ledger : []
    });
    return json(res, 200, { row: result.row, cash: result.cash, trust: result.trust, chain: result.chain, ledger: result.ledger, performance: result.finalPerformance });
  }

  if (!SERVICE_KEY) return json(res, 500, { error: 'Server is not configured with a service key.' });
  const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

  const teamId = String(body.teamId || '');
  if (!/^[0-9a-f-]{36}$/i.test(teamId)) return json(res, 400, { error: 'Missing team.' });
  const { data: team } = await db.from('teams').select('*').eq('id', teamId).maybeSingle();
  if (!team) return json(res, 404, { error: 'Team not found.' });
  const { data: session } = await db.from('game_sessions').select('*').eq('id', team.session_id).maybeSingle();
  if (!session || session.status !== 'live') return json(res, 409, { error: 'This stage is not open for submissions.' });

  const round = Number(session.round);
  const decisions = team.decisions || {};
  if (decisions[String(round)]?.submitted) return json(res, 409, { error: 'Your operating plan is already committed for this stage.' });

  const result = runRound({
    round,
    choices,
    chain: decisions.chain,
    cash: Number(team.cash),
    trust: Number(team.trust),
    event: session.event,
    prediction,
    rationale,
    ledger: Array.isArray(decisions.ledger) ? decisions.ledger : []
  });

  const newDecisions = {
    ...decisions,
    [String(round)]: { ...result.row, submitted: true, inputs: { ...choices }, choices: { ...choices }, rationale, prediction },
    ledger: result.ledger,
    chain: result.chain,
    finalPerformance: result.finalPerformance,
    performance: result.storedPerformance
  };
  const { error } = await db.from('teams')
    .update({ cash: result.cash, trust: result.trust, score: result.finalPerformance.cpi, decisions: newDecisions })
    .eq('id', team.id);
  if (error) return json(res, 500, { error: 'Could not save the operating plan.' });

  return json(res, 200, {
    row: result.row,
    cash: result.cash,
    trust: result.trust,
    chain: result.chain,
    ledger: result.ledger,
    performance: result.finalPerformance
  });
};

module.exports.runRound = runRound;
