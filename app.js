
const CONFIG={SUPABASE_URL:'https://orhcsrynrzorrnlupbih.supabase.co',SUPABASE_KEY:'sb_publishable_u3XeeyIL0d9kds658HTg_g_R6syc4AH'};
const isLive=()=>CONFIG.SUPABASE_URL.startsWith('https://')&&!CONFIG.SUPABASE_URL.includes('YOUR_')&&CONFIG.SUPABASE_KEY&&!CONFIG.SUPABASE_KEY.includes('YOUR_')&&window.supabase;
const INITIAL_CASH=500000;
const state={round:1,team:'DAIRY TITANS',members:'4 operators',cash:INITIAL_CASH,trust:76,rank:'—',submitted:false,event:null,ledger:[],choices:{},rationale:'',prediction:{volume:'',cash:''},chain:null,lastRoundRecord:null,sessionId:null,teamId:null,sessionCode:'',role:'player',finalCpi:0};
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
function go(id){document.querySelectorAll('.screen').forEach(x=>x.classList.remove('active'));const target=document.getElementById(id);if(target)target.classList.add('active');window.scrollTo(0,0)}
function showJoin(){go('join')}
function showRules(){go('rules')}
function showAdmin(){go('admin')}
function setLiveStatus(){const label=document.getElementById('modeLabel');if(label)label.textContent=liveReady()?'LIVE MULTIPLAYER':'DEMO MODE'}
async function initLive(){
 if(!isLive()){setLiveStatus();return}
 db=window.supabase.createClient(CONFIG.SUPABASE_URL,CONFIG.SUPABASE_KEY);
 setLiveStatus();
}

async function joinLiveRoom(){
 if(!liveReady())return false;
 const code=(document.getElementById('gameCode').value||'').trim().toUpperCase();
 const {data,error}=await db.from('game_sessions').select('*').eq('code',code).maybeSingle();
 if(error||!data){toast('Live room not found. Ask the organiser for the active game code.');return false}
 if(data.status==='finished'){toast('This room is already finished.');return false}
 if(data.settings?.version!=='5.0'){toast('This room belongs to an older simulation version. Ask the organiser to create a fresh room for the five-stage dairy supply chain.');return false}
 state.sessionId=data.id;state.sessionCode=data.code;state.round=data.round;state.event=data.event;
 state.team=(document.getElementById('teamName').value||'DAIRY TITANS').toUpperCase();state.members=document.getElementById('members').value||'4 operators';
 const existing=await db.from('teams').select('*').eq('session_id',data.id).eq('name',state.team).maybeSingle();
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

async function startGame(){
 state.round=1;state.cash=INITIAL_CASH;state.trust=76;state.ledger=[];state.submitted=false;state.event=null;state.choices={};state.rationale='';state.prediction={volume:'',cash:''};state.lastRoundRecord=null;state.chain=initialChain();
 if(liveReady()){if(!(await joinLiveRoom()))return}else{state.team=(document.getElementById('teamName').value||'DAIRY TITANS').toUpperCase();state.members=document.getElementById('members').value||'4 operators';setTimeout(autoDisruption,450)}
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
initLive();render();renderRoundControls();initSupplyChain3D();
initLive();render();renderRoundControls();initSupplyChain3D();