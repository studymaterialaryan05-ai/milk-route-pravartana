
const CONFIG={SUPABASE_URL:'https://orhcsrynrzorrnlupbih.supabase.co',SUPABASE_KEY:'sb_publishable_u3XeeyIL0d9kds658HTg_g_R6syc4AH'};
const isLive=()=>CONFIG.SUPABASE_URL.startsWith('https://')&&!CONFIG.SUPABASE_URL.includes('YOUR_')&&CONFIG.SUPABASE_KEY&&!CONFIG.SUPABASE_KEY.includes('YOUR_')&&window.supabase;
const INITIAL_CASH=500000;
const state={round:1,team:'DAIRY TITANS',members:'',cash:INITIAL_CASH,trust:76,rank:'—',submitted:false,event:null,ledger:[],choices:{},rationale:'',prediction:{volume:'',cash:''},chain:null,lastRoundRecord:null,sessionId:null,teamId:null,sessionCode:'',role:'player',finalCpi:0};
let db=null,sessionChannel=null,teamsChannel=null,leaderboardRefreshTimer=null;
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
const roundPlanInputs=[
[
{key:'milkTarget',label:'Milk procurement plan',group:'operations',min:4000,max:9000,step:250,value:6500,unit:'L',help:'How many litres will the cooperative commit to procure in this collection cycle? More volume creates supply, but can strain collection and downstream capacity.'},
{key:'collectionShifts',label:'Collection windows',group:'operations',min:1,max:3,step:1,value:2,unit:'shifts',help:'Choose how many organised collection windows the society will operate. More windows can reduce congestion, but add coordination effort.'},
{key:'producerPrice',label:'Producer payment rate',group:'strategy',min:28,max:42,step:.5,value:34,unit:'₹/L',help:'Set the illustrative procurement payment. A higher rate may protect farmer participation, but compresses the cooperative margin.'},
{key:'producerServices',label:'Producer support investment',group:'strategy',min:0,max:50000,step:2500,value:20000,unit:'₹',help:'Allocate resources to animal health, fodder, clean-milk extension and member services. Decide what the cooperative can sustain.'}
],
[
{key:'sampleCoverage',label:'Milk testing coverage',group:'operations',min:40,max:100,step:5,value:90,unit:'%',help:'What proportion of producer pours or lots will receive the planned testing protocol? Consider detection, queue time and traceability.'},
{key:'chillSetpoint',label:'BMC temperature setpoint',group:'operations',min:2,max:8,step:.5,value:4,unit:'°C',help:'Set the target temperature. NDDB guidance describes storage at 4°C or colder. Colder settings can increase energy use, while warmer settings raise quality risk.'},
{key:'bmcCapacity',label:'Available BMC capacity',group:'operations',min:3000,max:10000,step:250,value:7000,unit:'L',help:'How much milk can the chilling network hold in this cycle? Compare capacity with the actual milk arriving from Stage 1.'},
{key:'cleaningMinutes',label:'Cleaning and sanitation time',group:'strategy',min:5,max:30,step:1,value:18,unit:'min',help:'Allocate time for cleaning and verification between collection and dispatch cycles. Saving time here can transfer risk to the next batch.'}
],
[
{key:'routeCount',label:'Number of milk routes',group:'operations',min:1,max:6,step:1,value:3,unit:'routes',help:'How many collection routes will you operate? More routes increase coverage but add vehicle and coordination cost.'},
{key:'tankerCapacity',label:'Usable tanker capacity',group:'operations',min:2000,max:10000,step:500,value:7000,unit:'L',help:'Set usable capacity across the deployed tanker plan. Keep vehicle loading within safe and practical limits.'},
{key:'routeDistance',label:'Average route distance to dock',group:'operations',min:10,max:100,step:5,value:45,unit:'km',help:'Estimate average distance from the first collection point to the dairy dock. Consider road quality, stops, waiting and time windows.'},
{key:'outsourcedShare',label:'Outsourced fleet share',group:'strategy',min:0,max:100,step:5,value:30,unit:'%',help:'Decide how much capacity to contract from transport partners. Outsourcing can provide flexibility but reduces direct control.'}
],
[
{key:'plantCapacity',label:'Available processing capacity',group:'operations',min:3000,max:10000,step:250,value:7000,unit:'L',help:'Set the volume the plant can safely process in the available production window. Capacity should match the milk arriving at the dock.'},
{key:'lineUtilisation',label:'Planned line utilisation',group:'operations',min:50,max:95,step:5,value:82,unit:'%',help:'Higher utilisation may improve asset productivity, but very high utilisation leaves little buffer for cleaning, changeovers or failures.'},
{key:'maintenanceHours',label:'Preventive maintenance window',group:'operations',min:0,max:12,step:1,value:5,unit:'hours',help:'Reserve time for planned maintenance, instrument checks and process assurance. Pasteurisation safety controls remain mandatory.'},
{key:'liquidShare',label:'Liquid milk share of product mix',group:'strategy',min:40,max:90,step:5,value:70,unit:'%',help:'Choose the share allocated to liquid milk, with the balance available for value-added products. Consider market demand, margins and changeovers.'}
],
[
{key:'demandForecast',label:'Market demand forecast',group:'operations',min:3000,max:10000,step:250,value:6500,unit:'L',help:'Forecast the volume customers and distributors will actually require in the selling window. Use the available market intelligence.'},
{key:'fefoDiscipline',label:'FEFO dispatch compliance',group:'operations',min:40,max:100,step:5,value:90,unit:'%',help:'Set the share of eligible stock dispatched by First-Expiry-First-Out discipline. Batch visibility and retailer coordination matter.'},
{key:'coldCoverage',label:'Last-mile cold-chain coverage',group:'operations',min:40,max:100,step:5,value:90,unit:'%',help:'What share of deliveries will remain under the required temperature-controlled handling arrangement?'},
{key:'inventoryBuffer',label:'Safety stock / buffer',group:'strategy',min:0,max:25,step:1,value:8,unit:'%',help:'Set a buffer against demand and delivery uncertainty. Too little creates stockouts; too much increases expiry and returns.'},
{key:'retailPremium',label:'Retail price premium',group:'strategy',min:0,max:12,step:.5,value:3,unit:'₹/L',help:'Set a simulated premium above the base price. Higher prices may improve unit margin but can reduce demand and market share.'}
]
];


const disruptionBank={
1:[
{id:'fodder-shock',title:'FODDER PRICE SHOCK',severity:'HIGH',description:'A sudden rise in dry fodder and concentrate prices is pushing small producers to reconsider how much milk they send to the cooperative. Your procurement plan may no longer be affordable or attractive.',effects:{cash:-6500,trust:-5,volume:-250}},
{id:'farmer-flush',title:'UNEXPECTED MILK FLUSH',severity:'MEDIUM',description:'A neighbouring village has diverted a surplus evening pour to your society. An additional 900 litres are arriving, but the collection desk and chilling plan were not sized for it.',effects:{volume:900,service:-5,cold:-2,cash:-2400}},
{id:'private-buyer',title:'PRIVATE BUYER AT THE GATE',severity:'HIGH',description:'A private dairy agent offers an immediate cash premium to your largest producers. The cooperative risks losing a high-fat milk cluster before the next collection cycle.',effects:{trust:-12,volume:-500,quality:-2}},
{id:'payment-delay',title:'PAYMENT SETTLEMENT DELAY',severity:'MEDIUM',description:'The bank settlement file is delayed by 48 hours. Members are asking whether the cooperative can honour its payment commitments.',effects:{cash:-4000,trust:-8,reliability:-3}}
],
2:[
{id:'bmc-compressor',title:'BMC COMPRESSOR FAILURE',severity:'CRITICAL',description:'One Bulk Milk Cooler compressor trips during the collection peak. Temperature recovery is delayed and the team must decide how to protect the lots already received.',effects:{cold:-14,quality:-8,reliability:-8,cash:-6000}},
{id:'antibiotic-alert',title:'ANTIBIOTIC RESIDUE ALERT',severity:'CRITICAL',description:'A rapid screening strip indicates a possible antibiotic residue in one pooled lot. Do not assume a negative visual check is sufficient. Isolate, test and decide what can safely enter the chain.',effects:{quality:-12,service:-3,cash:-4500}},
{id:'water-contamination',title:'WATER QUALITY COMPLAINT',severity:'HIGH',description:'A cleaning-water sample from the society has been flagged. Previous equipment sanitation may be unreliable until the source is checked and the equipment is cleaned again.',effects:{quality:-9,reliability:-5,cash:-3200}},
{id:'power-cut',title:'RURAL POWER CUT',severity:'HIGH',description:'Grid power is unavailable for three hours. Backup power can protect only part of the chilling load. Prioritise the milk and preserve a traceable temperature record.',effects:{cold:-10,service:-4,cash:-4200}}
],
3:[
{id:'monsoon-closure',title:'MONSOON ROAD CLOSURE',severity:'CRITICAL',description:'A culvert on the shortest route is flooded. The tanker must be re-routed through a longer road with a later arrival window.',effects:{service:-12,cold:-5,reliability:-8,cash:-5000}},
{id:'tanker-breakdown',title:'TANKER BREAKDOWN',severity:'CRITICAL',description:'The largest insulated tanker develops a mechanical fault after the second pickup. The team must work with reduced fleet capacity and a transfer risk.',effects:{service:-9,cold:-5,reliability:-12,cash:-6500}},
{id:'diesel-shock',title:'DIESEL PRICE SPIKE',severity:'MEDIUM',description:'The transport contractor revises the fuel surcharge before dispatch. The route economics you approved are now under pressure.',effects:{cash:-8000,reliability:-2}},
{id:'border-queue',title:'RECEIVING DOCK QUEUE',severity:'HIGH',description:'A neighbouring union tanker reaches the dairy dock at the same time. Your vehicle waits outside the receiving bay, increasing turnaround time and temperature exposure.',effects:{service:-8,cold:-4,reliability:-4,cash:-3000}}
],
4:[
{id:'boiler-failure',title:'STEAM BOILER FAILURE',severity:'CRITICAL',description:'The boiler trips during the production window. The plant cannot maintain the planned throughput. Food-safety controls must remain intact while the schedule is rebuilt.',effects:{yield:-10,reliability:-12,service:-6,cash:-8500}},
{id:'cip-overrun',title:'CIP CYCLE OVERRUN',severity:'HIGH',description:'A cleaning-in-place cycle takes longer than planned after a failed verification check. Available production time has shrunk.',effects:{yield:-6,service:-5,reliability:-4,cash:-4000}},
{id:'packaging-shortage',title:'PACKAGING MATERIAL SHORTAGE',severity:'HIGH',description:'Packaging film and pouches are delayed. The liquid milk line cannot run the full planned schedule, while bulk and value-added options remain available.',effects:{yield:-5,service:-8,cash:-5000}},
{id:'quality-hold',title:'RAW MILK QUALITY HOLD',severity:'CRITICAL',description:'The quality laboratory holds a portion of the incoming milk pending confirmation. Re-plan line loading using only released milk.',effects:{quality:-7,yield:-6,service:-7}}
],
5:[
{id:'festival-surge',title:'FESTIVAL DEMAND SURGE',severity:'HIGH',description:'Distributor orders rise sharply for the next 24 hours. The market wants more milk and dahi, but dispatch capacity and shelf life have not increased.',effects:{service:-9,waste:3,cash:-3000}},
{id:'retailer-return',title:'RETAILER RETURN WAVE',severity:'HIGH',description:'Retailers report near-expiry stock and return unsold inventory. Your team must protect freshness and avoid pushing excess volume into the channel.',effects:{waste:8,quality:-4,cash:-5500}},
{id:'institutional-tender',title:'INSTITUTIONAL BULK ORDER',severity:'MEDIUM',description:'A hospital and hostel network offers a large weekly order at a lower unit margin but with predictable demand. Your channel allocation assumptions need revision.',effects:{service:4,cash:2500}},
{id:'cold-chain-breach',title:'DISTRIBUTOR COLD-CHAIN BREACH',severity:'CRITICAL',description:'A distributor refrigeration unit fails. A portion of the delivered stock may be outside the safe temperature envelope and requires assessment before sale.',effects:{cold:-10,quality:-8,waste:6,service:-5,cash:-4500}}
]
};

function liveReady(){return isLive()&&db}
function liveReady(){return isLive()&&db}
const portalMode=new URLSearchParams(location.search).get('portal')||'home';
function go(id){
 if(portalMode==='participant'&&id==='admin'){toast('Organiser controls are available only in the organiser portal.');return}
 if(portalMode==='organiser'&&['join','game','results','rules'].includes(id)){toast('Participant activities are available in the participant portal.');return}
 document.querySelectorAll('.screen').forEach(x=>x.classList.remove('active'));
 const target=document.getElementById(id);if(target)target.classList.add('active');window.scrollTo(0,0)
}
function showJoin(){if(portalMode==='organiser'){toast('Open the participant portal to join a team.');return}go('join')}
function showRules(){go('rules')}
function showAdmin(){if(portalMode==='participant'){toast('Open the organiser portal for game controls.');return}go('admin')}
if(portalMode==='participant')setTimeout(()=>go('join'),0);
if(portalMode==='organiser')setTimeout(()=>go('admin'),0);
function setLiveStatus(){const label=document.getElementById('modeLabel');if(label)label.textContent=liveReady()?'LIVE MULTIPLAYER':'DEMO MODE'}
const ORGANISER_EMAIL='rm47179@irma.ac.in';
let organiserVerified=false;
async function initLive(){
 if(!isLive()){setLiveStatus();return}
 db=window.supabase.createClient(CONFIG.SUPABASE_URL,CONFIG.SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 const {data:{session}}=await db.auth.getSession();
 if(session) await verifyOrganiserSession(session);
 db.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>verifyOrganiserSession(session),0)});
 setLiveStatus();
}
async function verifyOrganiserSession(session){
 const email=(session?.user?.email||'').toLowerCase();
 organiserVerified=Boolean(session&&email===ORGANISER_EMAIL);
 const controls=document.getElementById('organiserControls'),status=document.getElementById('organiserAuthStatus');
 const signout=document.getElementById('organiserSignOutBtn'),otp=document.getElementById('organiserOtpBtn');
 if(controls)controls.hidden=!organiserVerified;
 if(signout)signout.style.display=session?'inline-flex':'none';
 if(otp)otp.style.display=session?'none':'inline-flex';
 if(status)status.textContent=organiserVerified?'Signed in as '+email+'. Organiser controls unlocked.':session?'This account is not authorised for MILK ROUTE organiser access.':'Sign in is required before organiser controls become available.';
 if(session&&!organiserVerified)await db.auth.signOut();
}
async function sendOrganiserOtp(){
 if(!liveReady()){toast('Live connection is not available.');return}
 const {error}=await db.auth.signInWithOtp({email:ORGANISER_EMAIL,options:{emailRedirectTo:location.origin+location.pathname+'?portal=organiser'}});
 if(error){toast('Could not send sign-in link: '+error.message);return}
 const status=document.getElementById('organiserAuthStatus');if(status)status.textContent='Sign-in link sent to '+ORGANISER_EMAIL+'. Open it on this device to continue.';
 toast('Secure sign-in link sent.');
}
async function signOutOrganiser(){if(db)await db.auth.signOut();organiserVerified=false;const controls=document.getElementById('organiserControls');if(controls)controls.hidden=true;toast('Organiser signed out.')}
function requireOrganiser(){if(!organiserVerified){toast('Sign in with the authorised organiser email first.');return false}return true}

async function joinLiveRoom(){
 if(!liveReady())return false;
 const {data,error}=await db.from('game_sessions').select('*').eq('status','live').filter('settings->>version','eq','6.0').order('created_at',{ascending:false}).limit(1).maybeSingle();
 if(error||!data){toast('No active MILK ROUTE session is open yet. Please wait for the organiser to open the game.');return false}
 if(data.status==='finished'){toast('This room is already finished.');return false}
 if(data.settings?.version!=='6.0'){toast('This room belongs to an older simulation version. Ask the organiser to create a fresh room for the five-stage dairy supply chain.');return false}
 state.sessionId=data.id;state.sessionCode=data.code;state.round=data.round;state.event=data.event;
 state.team=(document.getElementById('teamName').value||'DAIRY TITANS').trim().toUpperCase();state.members=(document.getElementById('members').value||'').trim();
 const roster=state.members.split(',').map(n=>n.trim()).filter(Boolean);
 const normaliseName=n=>n.normalize('NFKC').toLocaleLowerCase().replace(/\\s+/g,' ').trim();
 const {data:registeredTeams,error:rosterError}=await db.from('teams').select('id,name,members').eq('session_id',data.id);
 if(rosterError){toast('Could not verify team allocation. Please try again.');return false}
 const existingTeam=(registeredTeams||[]).find(t=>normaliseName(t.name)===normaliseName(state.team));
 if(existingTeam){
  const oldMembers=(existingTeam.members||'').split(',').map(n=>normaliseName(n)).filter(Boolean);
  const newMembers=roster.map(normaliseName);
  if(oldMembers.length!==newMembers.length||oldMembers.some((n,i)=>n!==newMembers[i])){
   toast('This team name is already registered with a different member list. Contact the organiser.');return false;
  }
  state.teamId=existingTeam.id;
 }else{
  const usedNames=new Set((registeredTeams||[]).flatMap(t=>(t.members||'').split(',').map(normaliseName).filter(Boolean)));
  const conflicts=roster.filter(n=>usedNames.has(normaliseName(n)));
  if(conflicts.length){toast('Already allocated to another team: '+conflicts.join(', ')+'. Contact the organiser.');return false}
 }
 const existing=existingTeam?{data:await db.from('teams').select('*').eq('id',existingTeam.id).single().then(r=>r.data)}:{data:null};
 if(existing.data){
  state.teamId=existing.data.id;state.cash=Number(existing.data.cash);state.trust=Number(existing.data.trust);
  const saved=existing.data.decisions||{};state.submitted=Boolean(saved[String(state.round)]?.submitted);
  state.ledger=Array.isArray(saved.ledger)?saved.ledger:[];state.chain=saved.chain||initialChain();state.choices=saved[String(state.round)]?.inputs||{};state.rationale=saved[String(state.round)]?.rationale||'';state.prediction=saved[String(state.round)]?.prediction||{volume:'',cash:''};state.lastRoundRecord=saved[String(state.round)]||null;
 }else{
  state.cash=INITIAL_CASH;state.trust=76;state.ledger=[];state.chain=initialChain();state.submitted=false;state.lastRoundRecord=null;state.rationale='';state.prediction={volume:'',cash:''};
  const ins=await db.from('teams').insert({session_id:data.id,name:state.team,members:state.members,cash:INITIAL_CASH,trust:76,decisions:{ledger:[],chain:state.chain}}).select().single();
  if(ins.error){toast('Could not register team: '+ins.error.message);return false}state.teamId=ins.data.id;
 }
 subscribeLive();return true;
}
function subscribeLive(){
 if(!liveReady()||!state.sessionId)return;
 if(sessionChannel)db.removeChannel(sessionChannel);if(teamsChannel)db.removeChannel(teamsChannel);
 sessionChannel=db.channel('session-'+state.sessionId).on('postgres_changes',{event:'*',schema:'public',table:'game_sessions',filter:'id=eq.'+state.sessionId},payload=>handleSession(payload.new)).subscribe();
 teamsChannel=db.channel('teams-'+state.sessionId).on('postgres_changes',{event:'*',schema:'public',table:'teams',filter:'session_id=eq.'+state.sessionId},()=>{clearTimeout(leaderboardRefreshTimer);leaderboardRefreshTimer=setTimeout(refreshLeaderboard,300)}).subscribe();
 refreshLeaderboard();
}

function handleSession(row){
 if(!row)return;
 const previous=state.round;state.round=row.round;state.event=row.event;
 if(previous!==state.round){
  state.submitted=false;state.choices={};state.rationale='';state.prediction={volume:'',cash:''};state.lastRoundRecord=null;
  const lock=document.getElementById('lockBtn'),next=document.getElementById('nextRoundBtn');
  if(lock)lock.style.display='block';if(next)next.style.display='none';
  const debrief=document.getElementById('roundDebrief');if(debrief)debrief.style.display='none';
  startTimer();toast('Next stage opened: '+rounds[state.round-1].title);
 }
 if(row.status==='finished'){clearInterval(window.tick);if(state.role==='admin'){go('admin');renderOrganiserPerformanceDashboard()}else showFinalResults()}
 renderEvent();render();renderRoundControls();refreshDisruptionPicker();
}
async function refreshLeaderboard(){
 if(!liveReady()||!state.sessionId)return;
 const {data}=await db.from('teams').select('id,name,score,alive').eq('session_id',state.sessionId).order('score',{ascending:false});
 if(!data)return;
 const me=data.find(x=>x.id===state.teamId);if(me){state.rank='#'+(data.findIndex(x=>x.id===state.teamId)+1);document.getElementById('rank').textContent=state.rank}
 const alive=data.filter(x=>x.alive!==false);const adminAlive=document.getElementById('adminAlive');if(adminAlive)adminAlive.textContent=alive.length;const adminTeams=document.getElementById('adminTeams');if(adminTeams)adminTeams.innerHTML=data.length?data.map((x,i)=>'<div class="admin-team-row"><div><b>#'+(i+1)+' '+x.name+'</b><small>'+((x.alive!==false)?'ACTIVE':'ELIMINATED')+'</small></div><strong>'+Math.round(Number(x.score||0))+' CPI</strong></div>').join(''):'<div class="muted small">No teams connected yet.</div>';const el=document.getElementById('leaderboardRows');if(el&&data.length)el.innerHTML=data.map((x,i)=>'<div class="leader-row '+(x.id===state.teamId?'current':'')+'"><div class="leader-rank">#'+(i+1)+'</div><div class="leader-team">'+x.name+(x.id===state.teamId?'<span class="leader-note">YOUR TEAM</span>':'')+'</div><div class="leader-score">'+Math.round(Number(x.score||0))+' CPI</div><div class="leader-status">'+(i===0?'LEADING':x.alive?'ACTIVE':'ELIMINATED')+'</div></div>').join('');
}

function renderEvent(){
 const title=document.getElementById('eventTitle'),text=document.getElementById('eventText');
 const active=state.event&&Number(state.event.round)===Number(state.round);
 if(title)title.textContent=active?'SURPRISE DISRUPTION · '+state.event.title:'No disruption issued yet';
 if(text)text.textContent=active?state.event.description:'Operations are proceeding under the current plan. The organiser may issue a surprise event at any point before your team commits its stage decision.';
 const a=document.getElementById('adminEvent');if(a)a.textContent=active?state.event.title:'STANDBY';
 const severity=document.getElementById('eventSeverity');if(severity)severity.textContent=active?state.event.severity+' IMPACT':'NORMAL OPERATIONS';
 const alert=document.querySelector('#tab-decisions .alert');if(alert)alert.classList.toggle('surprise-active',Boolean(active));
 if(state.role==='admin')refreshDisruptionPicker();
}

function showLiveWaiting(){document.getElementById('lockBtn').style.display='none';document.getElementById('nextRoundBtn').style.display='none';toast('Decision locked. Waiting for the organiser to advance the room.')}

function validateTeamRegistration(){
 const raw=(document.getElementById('members')?.value||'').trim();
 const names=raw.split(',').map(x=>x.trim()).filter(Boolean);
 if(!document.getElementById('teamName')?.value.trim()){toast('Enter your team name first.');return false}
 if(names.length<1){toast('Enter at least one teammate name.');return false}
 if(names.length>3){toast('A team can have a maximum of 3 members. Remove the extra name.');return false}
 if(names.some(n=>n.length<2||n.length>50||!/^[\p{L}\p{M}][\p{L}\p{M} .’'-]*$/u.test(n))){toast('Enter names using letters, spaces, apostrophes, hyphens or initials.');return false}
 const normal=names.map(n=>n.toLocaleLowerCase());
 if(new Set(normal).size!==normal.length){toast('The same teammate name cannot be entered twice.');return false}
 document.getElementById('members').value=names.join(', ');
 return true;
}
async function startGame(){
 if(!validateTeamRegistration())return;
 state.round=1;state.cash=INITIAL_CASH;state.trust=76;state.ledger=[];state.submitted=false;state.event=null;state.choices={};state.rationale='';state.prediction={volume:'',cash:''};state.lastRoundRecord=null;state.chain=initialChain();
 if(liveReady()){if(!(await joinLiveRoom()))return}else{state.team=(document.getElementById('teamName').value||'DAIRY TITANS').toUpperCase();state.members=(document.getElementById('members').value||'').trim();setTimeout(autoDisruption,450)}
 document.getElementById('teamDisplay').textContent=state.team;document.getElementById('memberDisplay').textContent=state.members;
 go('game');renderEvent();render();renderRoundControls();if(state.submitted&&state.lastRoundRecord)renderRoundDebrief(state.lastRoundRecord);startTimer();
 toast(liveReady()?'Connected to the live dairy supply chain.':'Demo mode. Decisions are stored locally for this session.');
}
function tab(name,button){document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));const target=document.querySelector('#tab-'+name);if(target)target.classList.add('active');document.querySelectorAll('.nav').forEach(x=>x.classList.remove('active'));if(button)button.classList.add('active')}
document.addEventListener('input',e=>{
 const key=e.target?.dataset?.exerciseField;
 if(key&&!state.submitted){if(e.target.value==='')return;const value=e.target.type==='number'?Number(e.target.value):e.target.value;if(e.target.type==='number'&&!Number.isFinite(value))return;state.choices[key]=value;updateExercisePreview()}
 if(e.target?.id==='teamRationale')state.rationale=e.target.value;
 if(e.target?.id==='predictedOutput')state.prediction.volume=e.target.value;
 if(e.target?.id==='predictedCash')state.prediction.cash=e.target.value;
});
document.addEventListener('change',e=>{const key=e.target?.dataset?.exerciseField;if(key&&!state.submitted){state.choices[key]=e.target.type==='number'?Number(e.target.value):e.target.value;updateExercisePreview()}});

function pickEvent(){
 const pool=disruptionBank[state.round]||[];
 return pool.length?JSON.parse(JSON.stringify(pool[Math.floor(Math.random()*pool.length)])):null;
}
async function triggerEvent(){
 if(!requireOrganiser())return;
 if(state.role!=='admin'){toast('Only the organiser can issue a live disruption.');return}
 if(!state.sessionId){toast('Create or connect to a live room before issuing a disruption.');return}
 if(state.event?.round===state.round&&state.event?.issuedAt){toast('A disruption has already been issued in this stage.');return}
 const picker=document.getElementById('disruptionSelect'),selected=picker?.value||'random';
 const pool=disruptionBank[state.round]||[];
 const pickedBase=selected==='random'?pickEvent():pool.find(x=>x.id===selected);
 if(!pickedBase){toast('No disruption is available for this stage.');return}
 const {data:teams,error:teamError}=await db.from('teams').select('id,decisions').eq('session_id',state.sessionId);
 if(teamError){toast('Could not check team status: '+teamError.message);return}
 const committed=(teams||[]).filter(t=>t.decisions?.[String(state.round)]?.submitted).length;
 if((teams||[]).length>0&&committed===(teams||[]).length){toast('All teams have already committed this stage. Issue the next disruption before teams lock their decisions.');return}
 const picked={...pickedBase,round:state.round,issuedAt:new Date().toISOString(),eventType:'organiser-disruption'};
 if(committed>0)picked.description+=' Teams that have already committed this stage will not be recalculated. The disruption applies to teams yet to submit.';
 const {error}=await db.from('game_sessions').update({event:picked}).eq('id',state.sessionId);
 if(error){toast('Could not issue disruption: '+error.message);return}
 state.event=picked;renderEvent();refreshDisruptionPicker();
 toast('SURPRISE DISRUPTION ISSUED: '+picked.title);
}
function autoDisruption(){}
function refreshDisruptionPicker(){
 const picker=document.getElementById('disruptionSelect');if(!picker)return;
 const pool=disruptionBank[state.round]||[];
 picker.innerHTML='<option value="random">Random surprise from this stage</option>'+pool.map(x=>'<option value="'+x.id+'">'+x.title+' · '+x.severity+'</option>').join('');
 const already=state.event?.round===state.round&&state.event?.issuedAt;
 picker.disabled=Boolean(already);
 const button=document.getElementById('triggerDisruptionBtn');if(button){button.disabled=Boolean(already);button.textContent=already?'DISRUPTION ISSUED':'ISSUE SURPRISE NOW'}
 const label=document.getElementById('disruptionStatus');if(label)label.textContent=already?'Issued during this stage':'Ready to issue · Round '+state.round;
}

function clamp(value,min=0,max=100){return Math.max(min,Math.min(max,value))}
function formatPlanValue(spec,value){
 const n=Number(value),formatted=spec.step%1===0?n.toLocaleString('en-IN'):n.toFixed(1);
 return spec.unit.startsWith('₹')?'₹'+formatted+spec.unit.slice(1):formatted+' '+spec.unit;
}
function exerciseInput(key,label,value,min,max,step='1',unit='',help=''){
 state.choices[key]=state.choices[key]??value;
 return '<label class="exercise-field"><span>'+label+'</span><div class="exercise-input-line"><input type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+escapeHtml(state.choices[key])+'" data-exercise-field="'+key+'" '+(state.submitted?'disabled':'')+'/><small>'+unit+'</small></div>'+(help?'<em>'+help+'</em>':'')+'</label>';
}
function exerciseSelect(key,label,value,options,help=''){
 state.choices[key]=state.choices[key]??value;
 return '<label class="exercise-field"><span>'+label+'</span><select data-exercise-field="'+key+'" '+(state.submitted?'disabled':'')+'>'+options.map(x=>'<option value="'+x.value+'" '+(String(state.choices[key])===String(x.value)?'selected':'')+'>'+x.label+'</option>').join('')+'</select>'+(help?'<em>'+help+'</em>':'')+'</label>';
}
function exerciseHeading(kicker,title,brief){return '<div class="exercise-heading"><span>'+kicker+'</span><h3>'+title+'</h3><p>'+brief+'</p></div>'}
function renderRoundControls(){
 const host=document.getElementById('decisionCards'),round=state.round;if(!host||round<1||round>5)return;
 let html='';
 if(round===1){
  html=exerciseHeading('STAGE 01 · PROCUREMENT NEGOTIATION','The farmer negotiation desk','Three producer groups arrive with different volumes, milk composition and collection realities. Negotiate a viable offer for each group. Build a dependable milk pool without exhausting working capital or damaging farmer trust.');
  html+='<div class="exercise-brief-grid"><div><b>BUFFALO CLUSTER</b><span>High-fat milk · reliable volume · stronger bargaining power</span></div><div><b>SMALL COW PRODUCERS</b><span>Smaller daily pours · high member dependence · regular payments matter</span></div><div><b>REMOTE HAMLET</b><span>Longer collection distance · low volumes · access and inclusion matter</span></div></div><div class="procurement-board">';
  const groups=[['buffalo','Buffalo cluster','High-fat pooled milk',2800,38],['smallCow','Small cow producers','Distributed smallholder supply',2400,34],['remote','Remote hamlet','Higher collection cost and access risk',900,35]];
  html+=groups.map(g=>'<article class="procurement-offer"><div class="procurement-offer-title"><span>'+g[1]+'</span><small>'+g[2]+'</small></div>'+exerciseInput(g[0]+'Litres','Litres you will procure',g[3],0,5000,100,'L')+exerciseInput(g[0]+'Rate','Your offered rate',g[4],25,50,.5,'₹ / L')+'</article>').join('');
  html+='</div><div class="exercise-support-row">'+exerciseInput('supportInvestment','Producer services and extension budget',18000,0,60000,1000,'₹','Veterinary support, feed advice, clean-milk training and member services.')+exerciseInput('societyCapacity','Society receiving capacity',7000,3000,10000,250,'L','How much can your collection and chilling network realistically receive today?')+'</div><div class="exercise-live-preview" id="exercisePreview">Your negotiation determines the milk pool, average procurement price and farmer economics.</div>';
 }
 if(round===2){
  html=exerciseHeading('STAGE 02 · QUALITY CONTROL INVESTIGATION','The laboratory and quarantine desk','Three lots have arrived. The readings are not identical, and one lot carries a potential food-safety concern. Decide what to test, what to hold and what can be released. Your job is not to maximise accepted litres at any cost.');
  const lots=[{id:'A',name:'LOT A · MORNING BUFFALO MILK',litres:'40% of incoming volume',facts:'Temperature 3.8°C · Acidity 0.15% · Fat 6.2% · SNF 8.6%',risk:'Routine profile. Check whether the evidence supports release.'},{id:'B',name:'LOT B · LATE COLLECTION',litres:'35% of incoming volume',facts:'Temperature 7.5°C · Acidity 0.19% · Fat 4.8% · SNF 8.1%',risk:'Temperature and acidity warrant investigation. A rushed release may affect the pooled batch.'},{id:'C',name:'LOT C · REMOTE SOCIETY',litres:'25% of incoming volume',facts:'Temperature 4.1°C · Acidity 0.16% · Fat 3.7% · SNF 8.0%',risk:'A field alert suggests possible antibiotic residue. Sensory inspection cannot rule it out.'}];
  html+='<div class="quality-lab-board">'+lots.map(l=>'<article class="quality-lot-card"><div class="quality-lot-head"><b>'+l.name+'</b><span>'+l.litres+'</span></div><div class="quality-readings">'+l.facts+'</div><p>'+l.risk+'</p><div class="quality-decisions">'+exerciseSelect('lot'+l.id+'Test','Diagnostic test',l.id==='A'?'routine':l.id==='B'?'acidity':'antibiotic',[{value:'none',label:'No additional test'},{value:'routine',label:'Fat / SNF and routine quality'},{value:'acidity',label:'Acidity and microbial check'},{value:'antibiotic',label:'Antibiotic residue screen'},{value:'adulteration',label:'Adulteration screen'}])+exerciseSelect('lot'+l.id+'Action','Disposition decision',l.id==='A'?'release':'hold',[{value:'release',label:'Release to next stage'},{value:'hold',label:'Hold for confirmation'},{value:'reject',label:'Reject the lot'}])+'</div></article>').join('')+'</div>';
  html+='<div class="exercise-support-row">'+exerciseInput('coolingTarget','BMC cooling target',4,2,8,.5,'°C','The operational reference in this simulation is 4°C or colder.')+exerciseInput('qualityTestingBudget','Additional laboratory budget',9000,0,30000,500,'₹','Compare the cost of testing with the risk of a poor release decision.')+'</div>';
 }
 if(round===3){
  html=exerciseHeading('STAGE 03 · MILK ROUTE CONTROL TOWER','Design the collection and tanker routes','The milk is ready to move, but the network is fragmented. Allocate the milk across three routes, assign a departure window and decide the vehicle arrangement. Watch capacity, route length and time-temperature exposure together.');
  const routes=[['north','NORTH CLUSTER','35 km · paved road · 3 society stops',2600,2500],['river','RIVER BELT','48 km · bridge crossing · 4 society stops',2200,2100],['remoteRoute','REMOTE HAMLETS','68 km · mixed road · 5 society stops',1800,1400]];
  html+='<div class="route-network-board"><div class="route-network-spine"><span>VILLAGE SOCIETIES</span><i></i><b>CHILLING / UNION DOCK</b></div><div class="route-plan-grid">'+routes.map(r=>'<article class="route-plan-card"><div class="route-plan-title"><span>'+r[1]+'</span><small>'+r[2]+'</small></div><div class="route-capacity-note">PLANNING CAPACITY · '+r[3].toLocaleString('en-IN')+' L</div>'+exerciseInput(r[0]+'Volume','Milk assigned to route',r[4],0,6000,100,'L')+exerciseSelect(r[0]+'Departure','Departure window','06:00',[{value:'05:00',label:'05:00 · early dispatch'},{value:'06:00',label:'06:00 · standard window'},{value:'07:00',label:'07:00 · late dispatch'},{value:'08:00',label:'08:00 · delayed dispatch'}])+exerciseSelect(r[0]+'Vehicle','Vehicle arrangement','insulated',[{value:'insulated',label:'Insulated milk tanker'},{value:'cans',label:'Milk cans + feeder vehicle'},{value:'contract',label:'Contracted tanker'}])+'</article>').join('')+'</div></div><div class="exercise-live-preview" id="exercisePreview">The three route allocations must reconcile with the milk available at the chilling centre.</div>';
 }
 if(round===4){
  html=exerciseHeading('STAGE 04 · DAIRY PLANT PRODUCTION CONTROL','Build the production schedule','The commercial team wants several products, but production capacity, cleaning, maintenance and changeovers consume time. Allocate milk-equivalent litres across product lines and reserve time for plant reliability.');
  html+='<div class="plant-constraint-strip"><div><span>AVAILABLE MILK</span><b id="plantAvailable">'+Math.round(state.chain?.milkVolume||6000).toLocaleString('en-IN')+' L</b></div><div><span>PLANNING CAPACITY</span><b>6,500 L</b></div><div><span>SAFETY RULE</span><b>PASTEURISATION IS NON-NEGOTIABLE</b></div></div><div class="production-board"><div class="production-board-head"><span>PRODUCT LINE</span><span>MILK-EQUIVALENT INPUT</span><span>CONTRIBUTION / L</span></div>';
  const products=[['liquidMilk','Pasteurised liquid milk',4000,2.8,'Core daily demand · high throughput'],['dahi','Dahi / fermented products',1400,3.8,'Value addition · culture and set time'],['paneer','Paneer / high-value products',700,5.1,'Higher margin · yield and changeover sensitivity']];
  html+=products.map(p=>'<div class="production-board-row"><div><b>'+p[1]+'</b><small>'+p[4]+'</small></div>'+exerciseInput(p[0],'Planned litres',p[2],0,10000,100,'L')+'<strong>₹'+p[3].toFixed(2)+'</strong></div>').join('');
  html+='</div><div class="exercise-support-row">'+exerciseInput('maintenanceMinutes','Preventive maintenance reserve',60,0,240,15,'min','Reserve time for critical equipment checks and planned maintenance.')+exerciseInput('cipMinutes','Cleaning-in-place allocation',75,15,180,5,'min','Do not eliminate cleaning to chase utilisation.')+exerciseInput('changeovers','Number of product changeovers',2,0,8,1,'runs','Each changeover uses time and requires cleaning verification.')+'</div>';
 }
 if(round===5){
  html=exerciseHeading('STAGE 05 · MARKET ALLOCATION WAR ROOM','Allocate finished products across channels','Kirana stores, modern trade, institutions and rural retailers have different order sizes, delivery windows and commercial terms. Decide where each litre should go.');
  const channels=[['kirana','Kirana network','2,200 L indicative demand','High frequency · small drops',2000],['modernTrade','Modern trade','1,800 L indicative demand','Strict delivery slots · returns exposure',1600],['institutions','Institutions','1,400 L indicative demand','Bulk orders · lower unit margin',1300],['ruralRetail','Rural retail','900 L indicative demand','Longer routes · inclusion and access',700]];
  html+='<div class="channel-allocation-board">'+channels.map(c=>'<article class="channel-allocation-card"><span>'+c[1]+'</span><b>'+c[2]+'</b><small>'+c[3]+'</small>'+exerciseInput(c[0]+'Allocation','Allocate finished litres',c[4],0,8000,50,'L')+'</article>').join('')+'</div><div class="exercise-support-row">'+exerciseInput('fefoCompliance','FEFO dispatch discipline',90,40,100,5,'%','First-Expiry-First-Out discipline across batches and channels.')+exerciseInput('coldChainCoverage','Cold-chain delivery coverage',90,40,100,5,'%','Share of deliveries with verified temperature-controlled handling.')+exerciseInput('inventoryBuffer','Inventory buffer',8,0,25,1,'%','Balance safety stock against expiry and return risk.')+exerciseInput('retailPremium','Retail price premium',3,0,12,.5,'₹ / L','Price positioning affects demand and channel acceptance.')+'</div>';
 }
 const commitment='<div class="decision-section-head"><div><span>ANALYTICAL FORECAST</span><h3>Predict before you commit</h3></div><small>Your forecast will be compared with the simulated outcome.</small></div><div class="prediction-grid"><label>Expected litres leaving this stage<input id="predictedOutput" type="number" min="0" max="12000" step="50" value="'+escapeHtml(state.prediction.volume??'')+'" placeholder="Your volume estimate" '+(state.submitted?'disabled':'')+' /></label><label>Expected cash impact (₹)<input id="predictedCash" type="number" min="-200000" max="200000" step="500" value="'+escapeHtml(state.prediction.cash??'')+'" placeholder="Your estimate, plus or minus" '+(state.submitted?'disabled':'')+' /></label></div><label class="rationale-label">TEAM HYPOTHESIS & RATIONALE<textarea id="teamRationale" rows="3" maxlength="1200" placeholder="Explain the bottleneck you identified, the assumptions behind your numbers, the trade-off you are accepting and why this plan is best for the cooperative." '+(state.submitted?'disabled':'')+'>'+escapeHtml(state.rationale||'')+'</textarea></label><div class="commitment-footnote">Your team must forecast the result and defend the operating logic. There is no predefined answer key.</div>';
 let support=document.getElementById('planCommitment');if(!support){support=document.createElement('section');support.id='planCommitment';support.className='plan-commitment';host.insertAdjacentElement('afterend',support)}
 host.innerHTML=html;support.innerHTML=commitment;
 const lock=document.getElementById('lockBtn');if(lock)lock.disabled=state.submitted;
 const prompts=['Negotiate the producer pool and defend the economics.','Investigate the lots and make a release decision.','Build a route plan that reconciles milk, capacity and time.','Schedule the plant around capacity, yield and cleaning.','Allocate finished goods to channels without creating stockouts or returns.'];
 const prompt=document.getElementById('decisionPrompt');if(prompt)prompt.textContent=prompts[round-1];
 const title=document.getElementById('roundLearningTitle');if(title)title.textContent=rounds[round-1].learningTitle;
 const text=document.getElementById('roundLearningText');if(text)text.textContent=rounds[round-1].learning;
 const label=document.getElementById('roundConceptLabel');if(label)label.textContent=rounds[round-1].concept;
 const tags=document.getElementById('roundLearningTags');if(tags)tags.innerHTML=rounds[round-1].tags.map(t=>'<span>'+t+'</span>').join('');
 updateExercisePreview();updateSupplyChainStage();
}
function updateExercisePreview(){
 const el=document.getElementById('exercisePreview');if(!el)return;
 const v=state.choices,fmt=n=>Math.round(n).toLocaleString('en-IN');
 if(state.round===1){const total=['buffalo','smallCow','remote'].reduce((sum,k)=>sum+Number(v[k+'Litres']||0),0),bill=['buffalo','smallCow','remote'].reduce((sum,k)=>sum+Number(v[k+'Litres']||0)*Number(v[k+'Rate']||0),0);el.textContent='Planned collection: '+fmt(total)+' L · Estimated procurement bill: ₹'+fmt(bill)+'. Society capacity: '+fmt(Number(v.societyCapacity||7000))+' L. '+(total>Number(v.societyCapacity||7000)?'Warning: planned milk exceeds the receiving capacity.':'Capacity appears feasible, subject to real arrivals.')}
 if(state.round===3){const total=['north','river','remoteRoute'].reduce((sum,k)=>sum+Number(v[k+'Volume']||0),0);el.textContent='Route allocations: '+fmt(total)+' L against '+fmt(state.chain?.milkVolume||6000)+' L available. '+(total>(state.chain?.milkVolume||6000)?'Over-allocated: some milk cannot be transported.':total<(state.chain?.milkVolume||6000)?'Unallocated milk remains at the collection network.':'All available milk is assigned.')}
}
function renderEvent(){
 const title=document.getElementById('eventTitle'),text=document.getElementById('eventText');
 if(title)title.textContent=state.event?.title||'Stage challenge';
 if(text)text.textContent=state.event?.description||rounds[state.round-1]?.brief||'The milk journey is waiting.';
 const a=document.getElementById('adminEvent');if(a)a.textContent=state.event?.title||'STANDBY';
}
function showLiveWaiting(){const lock=document.getElementById('lockBtn'),next=document.getElementById('nextRoundBtn');if(lock)lock.style.display='none';if(next)next.style.display='none';toast('Operating plan committed. Waiting for the organiser to open the next stage.')}
function renderRoundDebrief(row){
 const host=document.getElementById('roundDebrief');if(!host)return;
 const r=rounds[row.round-1],pred=row.prediction||{};
 const predictedVolume=pred.volume==null||pred.volume===''?'Not entered':Number(pred.volume).toLocaleString('en-IN')+' L';
 const predictedCash=pred.cash==null||pred.cash===''?'Not entered':'₹'+Number(pred.cash).toLocaleString('en-IN');
 host.style.display='block';
 host.innerHTML='<div class="debrief-heading"><span>STAGE '+String(row.round).padStart(2,'0')+' · LEARNING DEBRIEF</span><h3>What happened to your milk?</h3></div><div class="debrief-stats"><div><small>INPUT VOLUME</small><b>'+Number(row.collected).toLocaleString('en-IN')+' L</b></div><div><small>DELIVERED</small><b>'+Number(row.delivered).toLocaleString('en-IN')+' L</b></div><div><small>REJECTED</small><b>'+Number(row.rejected||0).toLocaleString('en-IN')+' L</b></div><div><small>HELD / SPOILED</small><b>'+Number((row.held||0)+(row.spoiled||0)).toLocaleString('en-IN')+' L</b></div><div><small>OPERATING RESULT</small><b>₹'+Math.round(row.profit).toLocaleString('en-IN')+'</b></div></div><div class="debrief-lesson"><b>YOUR FORECAST VS OUTCOME</b><p>Predicted output: '+predictedVolume+' · Actual output: '+Number(row.delivered).toLocaleString('en-IN')+' L. Predicted cash impact: '+predictedCash+' · Actual: ₹'+Math.round(row.profit).toLocaleString('en-IN')+'.</p></div><div class="debrief-lesson"><b>YOUR OPERATING PLAN</b><p>'+escapeHtml((row.selectedInputs||[]).join(' · '))+'</p></div><div class="debrief-lesson"><b>YOUR OPERATING LOGIC</b><p>'+escapeHtml(row.rationale||'No rationale recorded.')+'</p></div><div class="debrief-lesson"><b>OPERATIONS LESSON</b><p>'+r.lesson+'</p></div><div class="debrief-lesson"><b>DISCUSSION QUESTION</b><p>'+r.reflection+'</p></div>';
}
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
async function submitDecision(){
 if(state.submitted){toast('Your operating plan is already committed for this stage.');return}
 const rationale=(document.getElementById('teamRationale')?.value||'').trim();
 const forecastVolume=document.getElementById('predictedOutput')?.value??'';
 const forecastCash=document.getElementById('predictedCash')?.value??'';
 if(rationale.length<25){toast('Add a short team rationale of at least 25 characters before committing.');return}
 if(forecastVolume===''||forecastCash===''){toast('Enter your predicted output and cash impact before committing.');return}
 state.rationale=rationale;state.prediction={volume:forecastVolume,cash:forecastCash};
 const rollback={cash:state.cash,trust:state.trust,chain:JSON.parse(JSON.stringify(state.chain)),ledger:state.ledger.slice()};
 const row=calculateDecision();state.ledger.push(row);state.submitted=true;state.lastRoundRecord=row;
 const score=calculateFinalPerformance().cpi;
 render();renderRoundDebrief(row);clearInterval(window.tick);
 if(liveReady()&&state.teamId){
  const saved=await getTeamDecisions();
  const decisions={...saved,[String(state.round)]:{...row,submitted:true,inputs:{...state.choices},choices:{...state.choices},rationale:state.rationale,prediction:state.prediction},ledger:state.ledger,chain:state.chain};
  const {error}=await db.from('teams').update({cash:state.cash,trust:state.trust,score,decisions}).eq('id',state.teamId);
  if(error){state.cash=rollback.cash;state.trust=rollback.trust;state.chain=rollback.chain;state.ledger=rollback.ledger;state.submitted=false;state.lastRoundRecord=null;render();renderRoundControls();toast('Could not save operating plan: '+error.message);return}
  showLiveWaiting();await refreshLeaderboard();
 }else{
  const lock=document.getElementById('lockBtn'),next=document.getElementById('nextRoundBtn');if(lock)lock.style.display='none';if(next)next.style.display='block';
  toast('Stage '+state.round+' complete. Review your forecast accuracy and learning debrief.');
 }
}
async function getTeamDecisions(){if(!liveReady()||!state.teamId)return{};const {data}=await db.from('teams').select('decisions').eq('id',state.teamId).single();return data?.decisions||{}}
async function nextRound(){
 if(liveReady()){if(state.role!=='admin'){toast('The organiser controls the shared stage. Wait for the next stage.');return}return advanceLiveRound()}
 if(!state.submitted){toast('Commit your operating plan before proceeding.');return}
 if(state.round>=5){showFinalResults();return}
 state.round++;state.submitted=false;state.choices={};state.rationale='';state.prediction={volume:'',cash:''};state.lastRoundRecord=null;state.event=null;document.getElementById('lockBtn').style.display='block';document.getElementById('nextRoundBtn').style.display='none';
 const debrief=document.getElementById('roundDebrief');if(debrief)debrief.style.display='none';
 renderEvent();render();renderRoundControls();startTimer();toast('Stage '+String(state.round).padStart(2,'0')+' opened.');
}
async function advanceLiveRound(){
 if(!requireOrganiser())return;
 if(!liveReady()||!state.sessionId)return;
 if(state.round>=5){const {error}=await db.from('game_sessions').update({status:'finished'}).eq('id',state.sessionId);if(error){toast('Could not close the room: '+error.message);return}clearInterval(window.tick);go('admin');await renderOrganiserPerformanceDashboard();toast('Simulation complete. Team performance dashboard is ready.');return}
 const next=state.round+1;
 const {error}=await db.from('game_sessions').update({round:next,event:null,status:'live'}).eq('id',state.sessionId);
 if(error)toast('Could not advance: '+error.message);else toast('Room advanced to stage '+String(next).padStart(2,'0'));
}
function render(){
 const r=rounds[state.round-1]||rounds[0],chain=state.chain||initialChain();
 const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value};
 set('roundEyebrow',r.eyebrow);set('roundTitle',r.title);set('briefTitle',r.concept);set('briefText',r.brief);
 set('cash','₹'+Math.round(state.cash).toLocaleString('en-IN'));set('trust',Math.round(state.trust));
 set('rank',state.rank||'—');set('adminRound',String(state.round).padStart(2,'0'));
 set('milk',Math.round(chain.milkVolume).toLocaleString('en-IN')+' L');set('qualityKpi',Math.round(chain.quality)+' / 100');set('coldKpi',Math.round(chain.cold)+' / 100');
 const capacity=document.getElementById('capacity');if(capacity)capacity.textContent='BMC / stage-specific';
 const ledger=document.getElementById('ledgerRows');if(ledger)ledger.innerHTML=state.ledger.map(x=>'<div class="ledger-entry"><div class="ledger-row"><span>STAGE '+x.round+'</span><span>'+Number(x.collected).toLocaleString('en-IN')+' L</span><span>'+Number(x.delivered).toLocaleString('en-IN')+' L</span><span>'+Number(x.rejected).toLocaleString('en-IN')+' L</span><span>₹'+Math.round(x.profit).toLocaleString('en-IN')+'</span></div><div class="ledger-learning-row"><b>'+escapeHtml(x.concept||'OPERATIONS STAGE')+'</b><p>'+escapeHtml(x.lesson||'Stage learning recorded.')+'</p></div></div>').join('');
 updateSupplyChainStage();
}
function startTimer(){let s=300;clearInterval(window.tick);const timer=document.getElementById('timer');if(timer)timer.textContent='05:00';window.tick=setInterval(()=>{s--;if(timer)timer.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(s<=0){clearInterval(window.tick);if(!state.submitted)submitDecision()}},1000)}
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
async function renderOrganiserPerformanceDashboard(){
 if(!liveReady()||!state.sessionId){toast('Connect the organiser to a live room first.');return}
 const panel=document.getElementById('organiserPerformanceDashboard');
 if(!panel)return;
 panel.style.display='block';
 const {data,error}=await db.from('teams').select('id,name,members,cash,trust,score,alive,decisions,created_at').eq('session_id',state.sessionId);
 if(error){toast('Could not load team performance: '+error.message);return}
 const teams=(data||[]).map(team=>({...team,performance:calculateStoredTeamPerformance(team)})).sort((a,b)=>b.performance.cpi-a.performance.cpi);
 const complete=teams.filter(t=>t.performance.roundsDone===5).length;
 document.getElementById('organiserDashboardMeta').textContent=teams.length+' teams · '+complete+' completed all 5 rounds';
 const average=teams.length?Math.round(teams.reduce((s,t)=>s+t.performance.cpi,0)/teams.length):0;
 const best=teams[0];
 document.getElementById('organiserPerformanceSummary').innerHTML=[
  ['REGISTERED TEAMS',teams.length],['FIVE-ROUND COMPLETIONS',complete],['AVERAGE FINAL CPI',average],['TOP TEAM',best?escapeHtml(best.name)+' · '+best.performance.cpi:'—']
 ].map(x=>'<div class="admin-stat"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('');
 const container=document.getElementById('organiserTeamPerformanceCards');
 if(!teams.length){container.innerHTML='<p class="muted">No teams have registered in this room yet.</p>';return}
 container.innerHTML=teams.map((team,index)=>{
  const p=team.performance;
  const metricHtml=p.metrics.map(m=>'<div class="team-metric-row"><span>'+m[0]+'</span><div class="perf-bar"><div class="perf-fill" style="width:'+m[1]+'%"></div></div><b>'+m[1]+'</b></div>').join('');
  const roundHtml=[1,2,3,4,5].map(r=>{
   const row=p.ledger.find(x=>Number(x.round)===r)||team.decisions[String(r)];
   return '<div class="team-round-cell"><small>ROUND '+r+'</small><b>'+(row&&typeof row.profit==='number'?'₹'+Math.round(row.profit).toLocaleString('en-IN'):'—')+'</b><span>'+(row&&row.delivered!=null?Number(row.delivered).toLocaleString('en-IN')+' L delivered':'Not submitted')+'</span></div>';
  }).join('');
  return '<article class="team-performance-card"><div class="team-performance-head"><div><span class="team-position">#'+(index+1)+' · '+(team.alive===false?'ELIMINATED':'FINAL STANDING')+'</span><h4>'+escapeHtml(team.name)+'</h4><small>'+escapeHtml(team.members||'Team members not specified')+'</small></div><div class="team-final-cpi"><small>FINAL CPI</small><b>'+p.cpi+'</b><span>/ 100</span></div></div><div class="team-outcome-strip"><div><small>FINAL CASH</small><b>₹'+Math.round(p.finalCash).toLocaleString('en-IN')+'</b></div><div><small>MILK DELIVERED</small><b>'+p.totalDelivered.toLocaleString('en-IN')+' L</b></div><div><small>FARMER TRUST</small><b>'+Math.round(p.trust)+'/100</b></div><div><small>ROUNDS</small><b>'+p.roundsDone+'/5</b></div></div><div class="team-score-split"><div><span>OPERATIONS · 60%</span><b>'+p.opsScore+'/100</b></div><div><span>STRATEGY · 40%</span><b>'+p.strategyScore+'/100</b></div></div><div class="team-metric-list">'+metricHtml+'</div><div class="team-rounds"><strong>ROUND-BY-ROUND EXECUTION</strong><div>'+roundHtml+'</div></div><div class="team-total-line"><span>Total operating profit across submitted rounds</span><b>₹'+Math.round(p.totalProfit).toLocaleString('en-IN')+'</b></div></article>';
 }).join('');
}
function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

async function showFinalResults(){
 const result=calculateFinalPerformance();state.finalCpi=result.cpi;
 const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value};
 set('finalCpi',result.cpi);set('finalCash','₹'+Math.round(state.cash).toLocaleString('en-IN'));set('finalDelivered',result.totalDelivered.toLocaleString('en-IN')+' L');set('finalTrust',result.farmer);
 set('resultsTitle',result.cpi>=85?'A resilient cooperative, end to end.':result.cpi>=70?'A workable chain with improvement opportunities.':'The chain exposed important operating gaps.');
 set('closureTitle',result.cpi>=85?'You protected the milk journey.':result.cpi>=70?'You balanced the chain under pressure.':'The journey revealed where the system breaks.');
 const metrics=document.getElementById('performanceMetrics');
 if(metrics)metrics.innerHTML=result.metrics.map(m=>'<div class="perf-row"><div class="perf-name">'+m[0]+'</div><div class="perf-bar"><div class="perf-fill" style="width:'+m[1]+'%"></div></div><div class="perf-value">'+m[1]+' <span>/ 100</span></div></div>').join('');
 const split=document.getElementById('scoreSplit');
 if(split)split.innerHTML='<div class="score-split-item"><span>OPERATIONS · 60%</span><b>'+result.opsScore+'/100</b><div class="perf-bar"><div class="perf-fill" style="width:'+result.opsScore+'%"></div></div></div><div class="score-split-item"><span>STRATEGY · 40%</span><b>'+result.strategyScore+'/100</b><div class="perf-bar"><div class="perf-fill strategy-fill" style="width:'+result.strategyScore+'%"></div></div></div>';
 const debrief=document.getElementById('closureText');if(debrief)debrief.textContent='Across five connected stages, your team managed farmer incentives, milk quality and chilling, route design, plant capacity and market fulfilment. You delivered '+result.totalDelivered.toLocaleString('en-IN')+' litres from '+result.totalCollected.toLocaleString('en-IN')+' litres collected, with '+result.totalSpoiled.toLocaleString('en-IN')+' litres spoiled. The final index is 60% operations and 40% strategy.';
 await refreshLeaderboard();go('results');
}
async function createLiveRoom(){
 if(!requireOrganiser())return;
 if(!liveReady()){toast('Configure Supabase URL and publishable key in app.js first.');return}
 const code=(document.getElementById('adminCode').value||'IRMA-RM-01').trim().toUpperCase();
 const {data,error}=await db.from('game_sessions').insert({code,round:1,status:'live',event:null,settings:{competition:'Milk Route',version:'6.0',model:'Indian dairy operations 60 strategy 40 simulation',startingMilkLitres:6000,startingCapital:INITIAL_CASH}}).select().single();
 if(error){toast('Could not create room: '+error.message);return}
 state.sessionId=data.id;state.sessionCode=code;state.round=1;state.event=data.event;state.role='admin';subscribeLive();renderEvent();refreshDisruptionPicker();render();toast('LIVE ROOM '+code+' CREATED');document.getElementById('adminRoomCode').textContent=code;go('admin')
}
async function connectAdmin(){
 if(!requireOrganiser())return;
 if(!liveReady()){toast('Configure Supabase first.');return}
 const code=(document.getElementById('adminCode').value||'IRMA-RM-01').trim().toUpperCase();const {data,error}=await db.from('game_sessions').select('*').eq('code',code).maybeSingle();if(error||!data){toast('Room not found. Create it first.');return}
 state.sessionId=data.id;state.sessionCode=code;state.round=data.round;state.event=data.event;state.role='admin';subscribeLive();renderEvent();refreshDisruptionPicker();render();document.getElementById('adminRoomCode').textContent=code;await refreshLeaderboard();toast('Connected to live room '+code);go('admin')
}
function endGame(){
 const message=state.submitted?'Your committed decisions are saved. You can return to the simulation later.':'Your current stage has not been committed. Leaving now may discard this stage’s decisions.';
 let modal=document.getElementById('exitConfirmModal');
 if(!modal){
  modal=document.createElement('div');modal.id='exitConfirmModal';modal.className='exit-confirm-overlay';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','exitConfirmTitle');
  modal.innerHTML='<div class="exit-confirm-card"><span class="eyebrow">SIMULATION CONTROL</span><h2 id="exitConfirmTitle">Leave the milk route?</h2><p id="exitConfirmMessage"></p><div class="exit-confirm-actions"><button type="button" class="btn ghost" id="exitStayBtn">STAY IN SIMULATION</button><button type="button" class="btn primary" id="exitLeaveBtn">EXIT SIMULATION</button></div></div>';
  document.body.appendChild(modal);
  modal.addEventListener('click',event=>{if(event.target===modal)closeExitConfirm()});
  modal.querySelector('#exitStayBtn').addEventListener('click',closeExitConfirm);
  modal.querySelector('#exitLeaveBtn').addEventListener('click',confirmExitGame);
 }
 document.getElementById('exitConfirmMessage').textContent=message;
 modal.classList.add('visible');modal.querySelector('#exitStayBtn').focus();
}
function closeExitConfirm(){const modal=document.getElementById('exitConfirmModal');if(modal){modal.classList.remove('visible')}}
function confirmExitGame(){
 closeExitConfirm();clearInterval(window.tick);
 if(state.round>=5&&state.submitted)showFinalResults();
 else{go('landing');toast('Simulation exited.')}
}
function resetDemo(){location.reload()}
function toast(t){const el=document.getElementById('toast');if(!el)return;el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2400)}

function updateSupplyChainStage(){
 const round=rounds[state.round-1]||rounds[0];
 const title=document.getElementById('chainStageTitle');if(title)title.textContent=['FARM GATE · PROCUREMENT','VILLAGE SOCIETY · TEST & CHILL','MILK ROUTE · TANKER LOGISTICS','DAIRY PLANT · PROCESSING','DISTRIBUTOR · RETAIL MARKET'][state.round-1];
 const note=document.getElementById('chainStageNote');if(note)note.textContent=round.concept+' · '+round.learningTitle;
 const steps=document.querySelectorAll('#chainStageSteps span');steps.forEach((step,index)=>{step.classList.toggle('active',index===state.round-1);step.classList.toggle('complete',index<state.round-1)});
 if(window.supplyChain3DUpdate)window.supplyChain3DUpdate(state.round);
}
function initSupplyChain3D(){
 const canvas=document.getElementById('supplyChain3d');
 if(!canvas||!window.THREE||canvas.dataset.ready==='1')return;
 const THREE=window.THREE;
 try{
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x10222a);scene.fog=new THREE.Fog(0x10222a,40,78);
  const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,18,31);camera.lookAt(0,1,0);
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  scene.add(new THREE.HemisphereLight(0xe9f3dc,0x314235,2));
  const sun=new THREE.DirectionalLight(0xffdcaa,2.6);sun.position.set(-10,20,14);sun.castShadow=true;scene.add(sun);
  const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const green=mat(0x456a42),darkGreen=mat(0x28452e),wood=mat(0x79563c),cream=mat(0xe8e1c9),white=mat(0xf1f0e9),black=mat(0x222725),steel=mat(0xb8c3c4,.35,.72),blue=mat(0x477b9b),red=mat(0xb65a3d),roadMat=mat(0x333b39),yellow=mat(0xd9bf57);
  // Procedural textures drawn once on canvas: brick, timber planks and grass. Cheap on GPU memory and reused by several meshes.
  function makeTexture(draw,repeatX=1,repeatY=1){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');draw(x,256);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.colorSpace=THREE.SRGBColorSpace;return t}
  const brickTex=makeTexture((x,s)=>{x.fillStyle='#b5573f';x.fillRect(0,0,s,s);const rows=8,cols=4;for(let r=0;r<rows;r++){const h=s/rows,off=(r%2)*(s/cols/2);for(let c2=-1;c2<=cols;c2++){const w=s/cols;const tone=(Math.sin(r*12.9+c2*7.3)*.5+.5)*18-9;x.fillStyle=`rgb(${181+tone},${87+tone*.5},${63+tone*.4})`;x.fillRect(c2*w+off,r*h,w-3,h-3)}}},2,1);
  const plankTex=makeTexture((x,s)=>{x.fillStyle='#8a5f3f';x.fillRect(0,0,s,s);for(let i=0;i<8;i++){const t=(Math.sin(i*5.7)*.5+.5)*14-7;x.fillStyle=`rgb(${138+t},${95+t*.6},${63+t*.4})`;x.fillRect(i*32,0,32,s);x.fillStyle='rgba(40,25,15,0.55)';x.fillRect(i*32,0,2,s)}for(let k=0;k<60;k++){x.fillStyle='rgba(50,30,15,0.18)';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*2,8+Math.random()*20)}},1,1);
  const grassTex=makeTexture((x,s)=>{x.fillStyle='#456a42';x.fillRect(0,0,s,s);for(let k=0;k<900;k++){const g=Math.random()*30-15;x.fillStyle=`rgba(${70+g},${105+g},${60+g},0.55)`;x.fillRect(Math.random()*s,Math.random()*s,2,2)}},8,4);
  const brickMat=new THREE.MeshStandardMaterial({map:brickTex,roughness:.92});
  const plankMat=new THREE.MeshStandardMaterial({map:plankTex,roughness:.85});
  const grassMat=new THREE.MeshStandardMaterial({map:grassTex,roughness:.95});
  const ground=new THREE.Mesh(new THREE.BoxGeometry(32,.3,13),grassMat);ground.position.y=-.25;ground.receiveShadow=true;scene.add(ground);
  const road=new THREE.Mesh(new THREE.BoxGeometry(29,.08,2.2),roadMat);road.position.set(0,-.04,3.2);scene.add(road);
  for(let x=-13;x<14;x+=2.3){const dash=new THREE.Mesh(new THREE.BoxGeometry(1.1,.03,.06),yellow);dash.position.set(x,.02,3.2);scene.add(dash)}
  const stations=[];
  function box(parent,x,y,z,w,h,d,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
  function cylinder(parent,x,y,z,r1,r2,h,material,segments=24){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
  function station(x,z,label,color){
   const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
   const pad=new THREE.Mesh(new THREE.CylinderGeometry(1.45,1.45,.14,36),mat(color));pad.position.y=.03;g.add(pad);
   const beacon=new THREE.Mesh(new THREE.SphereGeometry(.22,20,20),mat(color,.3,.2));beacon.position.y=2.6;g.add(beacon);
   stations.push({group:g,beacon,base:color,label});return g;
  }
  // Shared materials and small-part helpers. Small details skip shadow casting to keep the GPU cost low.
  const glass=mat(0x9fd3dc,.12,.3),roofDark=mat(0x3d4441,.75),straw=mat(0xd9b85f,.95),barnWood=mat(0x8a5f3f,.85),trim=mat(0xf4efe0,.6),ink=mat(0x1b2220,.6),concrete=mat(0x8f9690,.9),chrome=mat(0xdde5e6,.25,.85),pipeMat=mat(0x9aa6a8,.35,.8),lampWarm=mat(0xfff1c0,.3),awningRed=mat(0xc9493a,.7);
  function bx(p,x,y,z,w,h,d,m,shadow=false){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;p.add(o);return o}
  function cy(p,x,y,z,rt,rb,h,m,seg=16,shadow=false){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;p.add(o);return o}
  function prism(p,x,y,z,w,h,d,m){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
  function cow(parent,x,z,scale=1){
   const c=new THREE.Group();c.position.set(x,.32,z);c.scale.setScalar(scale);parent.add(c);
   const body=new THREE.Mesh(new THREE.SphereGeometry(.68,24,18),white);body.scale.set(1.25,.75,.7);body.castShadow=true;c.add(body);
   const patch1=new THREE.Mesh(new THREE.SphereGeometry(.3,16,12),black);patch1.position.set(-.25,.18,.42);patch1.scale.set(1,.8,.25);c.add(patch1);
   const patch2=patch1.clone();patch2.position.set(.48,-.06,-.35);c.add(patch2);
   const head=new THREE.Mesh(new THREE.SphereGeometry(.34,20,16),white);head.position.set(.88,.22,0);head.castShadow=true;c.add(head);
   const muzzle=new THREE.Mesh(new THREE.SphereGeometry(.19,16,12),red);muzzle.position.set(1.12,.12,0);c.add(muzzle);
   for(const zz of [-.2,.2]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),black);eye.position.set(.98,.35,zz);c.add(eye);const horn=new THREE.Mesh(new THREE.ConeGeometry(.07,.28,8),yellow);horn.position.set(.76,.57,zz);horn.rotation.z=-.35;c.add(horn)}
   for(const xx of [-.48,.48])for(const zz of [-.34,.34]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.48,10),black);leg.position.set(xx,-.38,zz);leg.castShadow=true;c.add(leg)}
   const udder=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),red);udder.position.set(-.18,-.35,0);c.add(udder);return c;
  }
  // Tile, dirt and material set used by the redesigned buildings and scenery.
  const tileTex=makeTexture((x,s)=>{x.fillStyle='#b4533a';x.fillRect(0,0,s,s);for(let r=0;r<8;r++)for(let c=-1;c<=4;c++){const off=(r%2)*32;x.fillStyle=(r+c)%3?'#c2624a':'#a2452f';x.fillRect(c*64+off+2,r*32+2,60,28);x.fillStyle='rgba(60,20,10,0.35)';x.fillRect(c*64+off,r*32+30,64,2)}},1,1);
  const dirtTex=makeTexture((x,s)=>{x.fillStyle='#6b4a2e';x.fillRect(0,0,s,s);for(let k=0;k<700;k++){const g=Math.random()*40-20;x.fillStyle=`rgba(${107+g},${74+g*.6},${46+g*.4},0.7)`;x.fillRect(Math.random()*s,Math.random()*s,2+Math.random()*2,2+Math.random()*2)}},6,2);
  const tileMat=new THREE.MeshStandardMaterial({map:tileTex,roughness:.7}),dirtMat=new THREE.MeshStandardMaterial({map:dirtTex,roughness:1});
  const crateMat=mat(0xf0bd2e,.7),rollMat=mat(0x9ea6a4,.6),blueSign=mat(0x2f6fb3,.5),waterMat=mat(0x4fb3d9,.15,.2),terracotta=mat(0xb65a3d,.8),
   litGlass=new THREE.MeshStandardMaterial({color:0xffd27a,emissive:0xffb347,emissiveIntensity:.9,roughness:.3});
  // 01 FARM: open-sided milk shed with a tiled roof, crates, milk churns, lantern and grazing cows.
  const farm=station(-12,-1.35,'FARM',0xa9b56c);
  bx(farm,0,.95,-1.0,3.2,1.9,.12,plankMat,true);
  bx(farm,-1.54,.95,0,.12,1.9,2.0,plankMat,true);
  bx(farm,1.54,.95,0,.12,1.9,2.0,plankMat,true);
  bx(farm,0,.03,0,3.1,.06,2.1,concrete);
  for(const x of [-1.45,1.45])bx(farm,x,.95,1.0,.14,1.9,.14,wood,true);
  prism(farm,0,1.9,0,3.8,1.3,2.7,tileMat);
  for(const [x,y,z] of [[-1.05,.25,.2],[-.5,.25,.2],[-1.05,.7,.2],[-.5,.7,.2]])bx(farm,x,y,z,.48,.44,.48,crateMat);
  for(const [x,z] of [[.4,.3],[.8,.3],[.6,-.1]]){cy(farm,x,.42,z,.2,.23,.8,steel,16);cy(farm,x,.86,z,.17,.17,.06,steel,16)}
  bx(farm,-1.2,1.45,1.02,.16,.22,.1,lampWarm);
  const cow1=cow(farm,-.3,2.1,.8),cow2=cow(farm,1.2,2.2,.7);cow2.rotation.y=Math.PI;
  // 02 VILLAGE COOPERATIVE: cream collection office with tiled roof, lit windows, door, planter and churns.
  const society=station(-6,-1.35,'SOCIETY',0xd0a45e);
  box(society,0,.8,0,2.8,1.6,2.1,cream);
  prism(society,0,1.6,0,3.3,.9,2.6,tileMat);
  bx(society,0,.62,1.07,.72,1.1,.06,wood);
  for(const s of [-1,1]){bx(society,s*.88,1.0,1.07,.52,.5,.05,trim);bx(society,s*.88,1.0,1.11,.42,.4,.02,litGlass)}
  bx(society,-1.95,.1,-.9,.9,.12,.7,steel);
  for(let x=-.9;x<=.9;x+=.6){cylinder(society,x,.42,-1.25,.18,.18,.6,steel);cylinder(society,x,.76,-1.25,.2,.2,.1,steel)}
  cy(society,1.55,.12,1.2,.2,.16,.24,terracotta,12);
  cy(society,1.55,.38,1.2,.24,.24,.18,mat(0x3f8035,.95),12);
  // 03 CHILLING: blue water basin with yellow railing, twin stainless coolers with drop emblems and an overhead pipe.
  const chill=station(0,-1.35,'CHILLING',0x63b8c1);
  cy(chill,0,.06,0,1.6,1.6,.12,concrete,40);
  cy(chill,0,.13,0,1.42,1.42,.08,waterMat,40);
  for(const x of [-.75,.75]){cylinder(chill,x,1.05,0,.58,.58,1.65,steel,32);const lid=new THREE.Mesh(new THREE.CylinderGeometry(.59,.59,.1,32),white);lid.position.set(x,1.9,0);chill.add(lid);cylinder(chill,x,.21,0,.07,.07,.3,black);cy(chill,x,1.3,0,.6,.6,.06,pipeMat,32);cy(chill,x,.8,0,.6,.6,.06,pipeMat,32);const emb=cy(chill,x,1.2,.6,.16,.16,.02,white,16);emb.rotation.x=Math.PI/2}
  const rail=new THREE.Mesh(new THREE.TorusGeometry(1.38,.03,6,32),yellow);rail.rotation.x=Math.PI/2;rail.position.y=.9;chill.add(rail);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;cy(chill,Math.cos(a)*1.38,.5,Math.sin(a)*1.38,.03,.03,.8,yellow,6)}
  cy(chill,0,2.1,0,.05,.05,1.5,pipeMat,8).rotation.z=Math.PI/2;
  for(const x of [-.75,.75])cy(chill,x,1.95,0,.05,.05,.3,pipeMat,8);
  // 04 PROCESSING PLANT: cream hall with blue roof, three chimneys with smoke, a lit windows row, a blue cow sign and a roll-up bay.
  const plant=station(6,-1.35,'PLANT',0xc4a56d);
  box(plant,0,1.15,0,3.4,2.3,2.9,cream);
  box(plant,0,2.35,0,3.7,.18,3.1,blue);
  for(const x of [-1,0,1]){cy(plant,x,3.0,-.5,.17,.2,1.3,steel,16);cy(plant,x,3.68,-.5,.22,.22,.08,ink,16)}
  bx(plant,0,1.85,1.47,2.1,.4,.04,blueSign);
  cy(plant,0,1.85,1.5,.14,.14,.02,white,16).rotation.x=Math.PI/2;
  for(const s of [-1,1])bx(plant,s*1.15,.95,1.47,.6,.55,.04,litGlass);
  bx(plant,0,.8,1.46,1.5,1.4,.05,rollMat);
  for(const y of [.5,.8,1.1])bx(plant,0,y,1.49,1.5,.04,.02,concrete);
  bx(plant,0,1.6,1.8,2.2,.08,.6,blue);
  // 05 MARKET: brick distributor shop with a striped awning, lit windows, roll-up door and crates out front.
  const market=station(12,-1.35,'MARKET',0xd5a56f);
  box(market,0,.85,0,3.3,1.7,2.6,brickMat);
  box(market,0,1.8,0,3.5,.18,2.8,cream);
  bx(market,0,1.55,1.31,2.4,.3,.04,ink);
  for(let i=0;i<5;i++)bx(market,-1.3+i*.65,1.2,1.6,.65,.08,.4,i%2?cream:awningRed);
  for(const s of [-1,1])bx(market,s*1.0,.75,1.31,.8,.6,.04,litGlass);
  bx(market,0,.6,1.32,1.3,1.2,.04,rollMat);
  for(const y of [.35,.6,.85])bx(market,0,y,1.34,1.3,.04,.02,concrete);
  for(const x of [-1.5,-.9,1.2])bx(market,x,.22,1.95,.5,.44,.5,crateMat);
  // Milk tanker truck on the road. Each wheel is a pivot group whose axle is its local Z axis, so it spins about its centre.
  const truck=new THREE.Group();scene.add(truck);
  truck.userData.wheels=[];
  const tyreMat=mat(0x1a1d1c,.92),rimMat=mat(0xc9d2d3,.3,.8),stripeMat=mat(0xd9bf57,.5),lampRed=mat(0xc0392b,.3,.1),bodyRed=mat(0xb8432f,.6);
  box(truck,-.3,.4,0,2.7,.3,.9,black);                 // chassis
  bx(truck,-.3,.3,0,2.9,.12,.6,ink);                   // underbody shadow
  box(truck,.7,.95,0,.85,1.15,.9,blue);                // cab body
  bx(truck,.7,1.56,0,.92,.08,.98,ink);                 // cab roof
  bx(truck,.7,.68,.455,.87,.08,.01,stripeMat);         // cab side stripe
  bx(truck,.7,.68,-.455,.87,.08,.01,stripeMat);
  bx(truck,1.135,1.02,0,.04,.46,.72,glass);            // windscreen
  bx(truck,1.22,.42,0,.1,.2,1,ink);                    // bumper
  bx(truck,1.19,.6,0,.03,.14,.6,rimMat);               // chrome grille
  for(const z of [-.36,.36])bx(truck,1.15,.75,z,.03,.1,.14,lampWarm);  // headlights
  for(const z of [-.36,.36])bx(truck,-1.66,.65,z,.03,.12,.14,lampRed); // tail lights
  for(const z of [-.6,.6])bx(truck,1.1,1.25,z,.04,.25,.04,ink);        // mirror arms
  const tank=cylinder(truck,-.55,1.12,0,.52,.52,1.55,steel,32);tank.rotation.z=Math.PI/2;tank.scale.x=1.25;
  for(const x of [-1.1,-.3]){const band=cy(truck,x,1.12,0,.56,.56,.05,pipeMat,32);band.rotation.z=Math.PI/2}
  bx(truck,-.55,1.645,0,1.2,.02,.14,stripeMat);        // tank top stripe
  bx(truck,-.55,.62,0,1.4,.12,.7,ink);                 // tank cradle
  cy(truck,.25,1.9,-.35,.05,.05,.6,rimMat,10);         // chrome exhaust
  for(const x of [-1,.75])for(const z of [-.6,.6])bx(truck,x,.68,z,.6,.06,.2,ink);  // fender arches
  function wheel(x,z){
   const g=new THREE.Group();g.position.set(x,.3,z);truck.add(g);
   const tyre=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.16,24),tyreMat);tyre.rotation.x=Math.PI/2;tyre.castShadow=true;g.add(tyre);
   const rim=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.18,20),rimMat);rim.rotation.x=Math.PI/2;g.add(rim);
   const hub=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.2,12),steel);hub.rotation.x=Math.PI/2;g.add(hub);
   for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const lug=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.21,6),steel);lug.rotation.x=Math.PI/2;lug.position.set(Math.cos(a)*.11,Math.sin(a)*.11,0);g.add(lug)}
   truck.userData.wheels.push(g);
  }
  for(const x of [-1,.75])for(const z of [-.53,.53])wheel(x,z);
  const arrow=new THREE.Mesh(new THREE.ConeGeometry(.18,.5,12),yellow);arrow.rotation.z=-Math.PI/2;arrow.position.set(1.4,1.05,0);truck.add(arrow);
  // Scenery: trees, hedges, flowers, rocks, fences, lamp posts, smoke and a dirt base frame the diorama.
  // Geometry and materials are shared across all instances to keep draw calls and memory low.
  const dirtBase=new THREE.Mesh(new THREE.BoxGeometry(32.6,1.6,13.3),dirtMat);dirtBase.position.y=-1.05;dirtBase.receiveShadow=true;scene.add(dirtBase);
  const crownGeo=new THREE.IcosahedronGeometry(.85,1),bushGeo=new THREE.IcosahedronGeometry(.34,0),rockGeo=new THREE.DodecahedronGeometry(.22,0),trunkGeo=new THREE.CylinderGeometry(.1,.15,.9,7),flowerGeo=new THREE.SphereGeometry(.07,6,5),poleGeo=new THREE.CylinderGeometry(.04,.05,1.8,6),lampGeo=new THREE.SphereGeometry(.16,10,8),puffGeo=new THREE.SphereGeometry(.3,10,8),postGeo=new THREE.BoxGeometry(.08,.6,.08),fenceRailGeo=new THREE.BoxGeometry(30,.06,.05);
  const leafA=mat(0x4f9a3c,.9),leafB=mat(0x6cb34a,.9),leafC=mat(0x3d7f34,.9),bushMat2=mat(0x3f8035,.95),rockMat=mat(0x8a8f8c,.95),pinkMat=mat(0xf08fb0,.6),yellowFlower=mat(0xf5d04a,.6),whiteFlower=mat(0xfbf7ea,.6),lampMat=new THREE.MeshStandardMaterial({color:0xffe2a0,emissive:0xffc860,emissiveIntensity:1.4}),smokeMat=new THREE.MeshStandardMaterial({color:0xe9eef0,transparent:true,opacity:.55,roughness:1});
  const leaves=[leafA,leafB,leafC];
  function addMesh(geo,m,x,y,z,s=1){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.setScalar(s);o.receiveShadow=true;scene.add(o);return o}
  function tree(x,z,s,leaf){const t=new THREE.Group();t.position.set(x,0,z);t.scale.setScalar(s);scene.add(t);const tr=new THREE.Mesh(trunkGeo,wood);tr.position.y=.45;t.add(tr);for(const [ox,oy,oz,k] of [[0,1.5,0,1],[-.4,1.2,.25,.75],[.45,1.25,-.1,.7]]){const c=new THREE.Mesh(crownGeo,leaf);c.position.set(ox,oy,oz);c.scale.setScalar(k);t.add(c)}return t}
  [[-15,-4.8,1.05],[-11.2,-5.2,.9],[-7.4,-4.6,1.1],[-3.6,-5.4,.95],[.4,-4.9,1.15],[4.2,-5.1,.9],[8,-4.7,1.05],[11.8,-5.3,.95],[15.4,-4.9,1.1]].forEach(([x,z,s],i)=>tree(x,z,s,leaves[i%3]));
  [[-14.5,5.8,.8],[-4.5,5.9,.75],[5.5,5.8,.85],[14.5,5.9,.8]].forEach(([x,z,s],i)=>tree(x,z,s,leaves[(i+1)%3]));
  for(let x=-15;x<=15.01;x+=1.5)addMesh(postGeo,wood,x,.3,-3.9);
  addMesh(fenceRailGeo,wood,0,.55,-3.9);
  for(const [x,z] of [[-12.5,5.0],[-9,5.3],[-5.5,4.9],[-2,5.2],[2,5.0],[6,5.3],[9.5,4.9],[13,5.2],[-9.2,-3.2],[-3,-3.2],[3,-3.2],[9,-3.2]]){addMesh(bushGeo,bushMat2,x,.22,z,1.1);addMesh(bushGeo,bushMat2,x+.3,.18,z+.12,.85)}
  for(const [x,z,s] of [[-13,5.6,1.2],[-6.8,5.9,.9],[3.4,5.7,1.1],[11.5,5.9,1]])addMesh(rockGeo,rockMat,x,.1,z,s);
  for(let i=0;i<18;i++){const m=i%3===0?pinkMat:i%3===1?yellowFlower:whiteFlower;addMesh(flowerGeo,m,-14+i*1.7,.08,5.5+(i%3)*.25)}
  for(const x of [-15.2,15.2]){addMesh(poleGeo,ink,x,.9,3.2);addMesh(lampGeo,lampMat,x,1.85,3.2)}
  // Smoke above the plant chimneys (plant station sits at x=6, z=-1.35; chimneys at local z=-0.5).
  for(const [dx,y,dz,s] of [[-1,3.95,0,.9],[0,4.2,.1,1.1],[1,3.9,0,.8],[-.8,4.6,.2,1.2],[.9,4.8,.1,1]])addMesh(puffGeo,smokeMat,6+dx,y,-1.85+dz,s);
  const ambientParticles=new THREE.Group();scene.add(ambientParticles);
  for(let i=0;i<28;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.035,6,6),mat(0xe6e8c8));p.position.set(-14+Math.random()*28,.3+Math.random()*2,-5+Math.random()*8);ambientParticles.add(p)}
  const targetColors=[0xcce06c,0xe2b977,0x69c7d0,0xd1b171,0xe6ba76];
  let lastWidth=0,lastHeight=0,truckStartX=-12,truckTargetX=-12,truckMotionStarted=0;
  const stageTruckPositions=[-12,-6,0,6,12];// stage n drives the truck to station n, one step forward per level
  truck.position.set(-12,.02,3.2);
  function updateStage(n){
   const activeStations=n===2?[1,2]:n===3?[]:[n===1?0:n===4?3:4];
   stations.forEach((st,index)=>{const active=activeStations.includes(index);st.beacon.material.color.setHex(active?targetColors[index]:0x59645b);st.group.scale.setScalar(active?1.12:1);st.beacon.scale.setScalar(active?1.5:1)});
   const routeActive=n===3;
   truckStartX=truck.position.x;truckTargetX=stageTruckPositions[n-1]??-12;truckMotionStarted=performance.now();
   arrow.material.color.setHex(routeActive?0xd8ff4f:0xd9bf57);
  }
  function resize(){const w=canvas.clientWidth||900,h=canvas.clientHeight||300;if(w===lastWidth&&h===lastHeight)return;lastWidth=w;lastHeight=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  const animate=now=>{
   requestAnimationFrame(animate);resize();
   if(truckMotionStarted){
    const progress=Math.min(1,(now-truckMotionStarted)/1300),eased=progress*progress*(3-2*progress);
    truck.position.x=truckStartX+(truckTargetX-truckStartX)*eased;
    (truck.userData.wheels||[]).forEach(w=>{w.rotation.z=progress<1?eased*2.8:0});
    if(progress>=1){truck.position.x=truckTargetX;truckMotionStarted=0;(truck.userData.wheels||[]).forEach(w=>w.rotation.z=0)}
   }
   renderer.render(scene,camera);
  };
  canvas.dataset.ready='1';window.supplyChain3DUpdate=updateStage;updateStage(state.round||1);resize();requestAnimationFrame(animate);
 }catch(error){console.warn('3D supply-chain scene unavailable:',error);canvas.parentElement.classList.add('scene-fallback')}
}

initLive();render();renderRoundControls();initSupplyChain3D();