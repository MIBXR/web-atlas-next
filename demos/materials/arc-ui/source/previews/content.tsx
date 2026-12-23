import { useRef, useState } from 'react';
import { Archive, Check, Folder, File, Plus, Inbox, Settings, Download } from 'lucide-react';
import { Button } from '../upstream/registry/components/button/button';
import { Avatar } from '../upstream/registry/components/avatar/avatar';
import { AvatarGroup } from '../upstream/registry/components/avatar-group/avatar-group';
import { Accordion } from '../upstream/registry/components/accordion/accordion';
import { Drawer, DrawerTrigger, DrawerContent, DrawerClose } from '../upstream/registry/components/drawer/drawer';
import { Dialog, DialogTrigger, DialogContent, DialogClose } from '../upstream/registry/components/dialog/dialog';
import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from '../upstream/registry/components/popover/popover';
import { Tooltip } from '../upstream/registry/components/tooltip/tooltip';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../upstream/registry/components/tabs/tabs';
import { ExpandableCard } from '../upstream/registry/components/expandable-card/expandable-card';
import { Breadcrumb } from '../upstream/registry/components/breadcrumb/breadcrumb';
import { Alert } from '../upstream/registry/components/alert/alert';
import Toast from '../upstream/registry/components/toast/toast';
import { Progress } from '../upstream/registry/components/progress/progress';
import { Skeleton } from '../upstream/registry/components/skeleton/skeleton';
import { Kbd } from '../upstream/registry/components/kbd/kbd';
import { StatusDot } from '../upstream/registry/components/status-dot/status-dot';
import { Badge } from '../upstream/registry/components/badge/badge';
import { Card } from '../upstream/registry/components/card/card';
import { MetricCard } from '../upstream/registry/components/metric-card/metric-card';
import { EmptyState } from '../upstream/registry/components/empty-state/empty-state';
import { TreeView } from '../upstream/registry/components/tree-view/tree-view';
import { Pagination } from '../upstream/registry/components/pagination/pagination';
import { FilterToolbar } from '../upstream/registry/components/filter-toolbar/filter-toolbar';
import { SortableDataTable } from '../upstream/registry/components/sortable-data-table/sortable-data-table';
import { CodeBlock } from '../upstream/registry/components/code-block/code-block';
import { ReorderableList } from '../upstream/registry/components/reorderable-list/reorderable-list';
import { BottomSheet, BottomSheetClose } from '../upstream/registry/components/bottom-sheet/bottom-sheet';
import { HoverCard, HoverCardProfile } from '../upstream/registry/components/hover-card/hover-card';
import { ResizablePanels, ResizablePanel } from '../upstream/registry/components/resizable-panels/resizable-panels';
import { ToastStack, useToastStack } from '../upstream/registry/components/toast-stack/toast-stack';
import { UsageMeter } from '../upstream/registry/components/usage-meter/usage-meter';
import { OnboardingChecklist } from '../upstream/registry/components/onboarding-checklist/onboarding-checklist';
import { ImageCompare } from '../upstream/registry/components/image-compare/image-compare';
import { Carousel } from '../upstream/registry/components/carousel/carousel';
import { CardStack } from '../upstream/registry/components/card-stack/card-stack';
import { Timeline } from '../upstream/registry/components/timeline/timeline';
import { UserMenu } from '../upstream/registry/components/user-menu/user-menu';
import { Stepper } from '../upstream/registry/components/stepper/stepper';
import { Countdown } from '../upstream/registry/components/countdown/countdown';
import { CookieConsent, type CookieConsentHandle } from '../upstream/registry/components/cookie-consent/cookie-consent';
import { AnnouncementBar } from '../upstream/registry/components/announcement-bar/announcement-bar';
import { JsonViewer } from '../upstream/registry/components/json-viewer/json-viewer';
import { TreeTable } from '../upstream/registry/components/tree-table/tree-table';
import { ChatThread } from '../upstream/registry/components/chat-thread/chat-thread';
import { BillingToggle, BillingPrice } from '../upstream/registry/components/billing-toggle/billing-toggle';
import { ScrollArea } from '../upstream/registry/components/scroll-area/scroll-area';
import { CommentThread } from '../upstream/registry/components/comment-thread/comment-thread';
import { CommandPalette } from '../upstream/registry/components/command-palette/command-palette';
import { NotificationCenter } from '../upstream/registry/components/notification-center/notification-center';
import { people, photos, mediaUrl } from '../media';

export const contentIds=['drawer','avatar','avatar-group','accordion','dialog','popover','tooltip','tabs','expandable-card','breadcrumb','alert','toast','progress','skeleton','badge','status-dot','card','metric-card','empty-state','tree-view','pagination','filter-toolbar','sortable-data-table','code-block','kbd','reorderable-list','bottom-sheet','hover-card','resizable-panels','toast-stack','usage-meter','onboarding-checklist','image-compare','carousel','card-stack','timeline','user-menu','stepper','countdown','cookie-consent','announcement-bar','json-viewer','tree-table','chat-thread','billing-toggle','scroll-area','comment-thread','command-palette','notification-center'];
const dotStatuses=['online','busy','away','degraded','offline'] as const;
const projects=[{id:'brand',name:'Brand system',team:'Design',status:'In progress',budget:12400},{id:'web',name:'Website redesign',team:'Engineering',status:'Review',budget:28000},{id:'mobile',name:'Mobile experience',team:'Product',status:'Planning',budget:18000},{id:'docs',name:'Documentation',team:'Engineering',status:'Done',budget:6400}];
const tableColumns=[{key:'name',label:'Project',sortable:true},{key:'team',label:'Team',sortable:true},{key:'status',label:'Status',sortable:true},{key:'budget',label:'Budget',sortable:true,numeric:true,render:(value:unknown)=>`$${Number(value).toLocaleString('en-US')}`}];
const treeRows=[{id:'design',data:{name:'Design',status:'3 projects'},children:projects.slice(0,2).map(p=>({id:p.id,data:{name:p.name,status:p.status}}))},{id:'engineering',data:{name:'Engineering',status:'2 projects'},children:projects.slice(2).map(p=>({id:p.id,data:{name:p.name,status:p.status}}))}];
const faq=[{title:'How do I add a component?',content:<p>Install with the shadcn CLI or copy the source into your project.</p>},{title:'Can I change how it looks?',content:<p>Every component is plain TypeScript and CSS Modules. Keep the behavior and make it your own.</p>},{title:'Does it respect reduced motion?',content:<p>Yes. Each component includes a reduced motion path that preserves content and controls.</p>}];
const code='import { Button } from "@/components/arc/button/button";\n\nexport function SaveButton() {\n  return <Button onClick={() => console.log("Saved")}>Save changes</Button>;\n}';
const now=Date.now();
const initialNotifications=[{id:'review',title:'Design review ready',description:'Emma shared a new version of the homepage.',time:'2 min ago',actor:{name:people[0].name,photo:people[0].src}},{id:'invite',title:'Welcome to the team',description:'Your workspace is ready.',time:'1 hour ago',tone:'success' as const},{id:'storage',title:'Storage is almost full',time:'Yesterday',tone:'warning' as const,read:true}];

export function ContentPreview({id}:{id:string}){
  const [status,setStatus]=useState('');
  const [dotStatus,setDotStatus]=useState<typeof dotStatuses[number]>('online');
  const [pressed,setPressed]=useState('');
  const pressTimer=useRef<number>(undefined);
  const [open,setOpen]=useState(false);
  const [active,setActive]=useState(false);
  const [page,setPage]=useState(1);
  const [value,setValue]=useState(42);
  const [period,setPeriod]=useState('monthly');
  const [filters,setFilters]=useState([{id:'status',label:'Status',value:'In progress'},{id:'team',label:'Team',value:'Design'}]);
  const [reorder,setReorder]=useState(projects.map(p=>({id:p.id,title:p.name,detail:p.team})));
  const [notifications,setNotifications]=useState(initialNotifications);
  const cookie=useRef<CookieConsentHandle>(null);
  const {toast,dismiss,update}=useToastStack();
  const say=(text:string)=>()=>setStatus(text);
  const form=<div className="example-stack"><p>Keep your team in the loop without leaving the page.</p><label className="example-field">Project name<input defaultValue="Arc launch"/></label><Button onClick={say('Changes saved')}>Save changes</Button></div>;
  const photo=(index:number,props={})=><img src={mediaUrl(photos[index].src)} alt={photos[index].alt} {...props}/>;
  let view;
  switch(id){
    case 'avatar':view=<div className="avatar-examples">{(['sm','md','lg','xl'] as const).map((size,index)=><div key={size}><Avatar name={people[index].name} src={people[index].src} size={size} status={index===1?'online':undefined}/><small>{size}</small></div>)}<div><Avatar name="Alex Morgan"/><small>Fallback</small></div></div>;break;
    case 'avatar-group':view=<div className="example-stack"><AvatarGroup members={people.slice(0,7).map(p=>({name:p.name,src:p.src}))} max={4} label="Project team"/><AvatarGroup members={people.slice(0,5).map(p=>({name:p.name,src:p.src}))} max={3} size="lg"/></div>;break;
    case 'accordion':view=<Accordion items={faq}/>;break;
    case 'drawer':view=<div className="example-row">{(['right','left','bottom'] as const).map(side=><Drawer key={side}><DrawerTrigger asChild><Button variant="secondary">Open {side} drawer</Button></DrawerTrigger><DrawerContent side={side} title="Project details" description="A focused surface that slides in beside your work.">{form}<DrawerClose asChild><Button variant="ghost">Close</Button></DrawerClose></DrawerContent></Drawer>)}</div>;break;
    case 'dialog':view=<Dialog><DialogTrigger asChild><Button>Open dialog</Button></DialogTrigger><DialogContent title="Share project" description="Choose who can access your project.">{form}<DialogClose asChild><Button variant="secondary">Done</Button></DialogClose></DialogContent></Dialog>;break;
    case 'popover':view=<Popover><PopoverTrigger asChild><Button variant="secondary">Project settings</Button></PopoverTrigger><PopoverContent>{form}<PopoverClose asChild><Button variant="ghost">Close</Button></PopoverClose></PopoverContent></Popover>;break;
    case 'tooltip':view=<div className="example-row">{(['top','bottom','left','right'] as const).map(side=><Tooltip key={side} content={`Tooltip on the ${side}`} side={side}><Button variant="secondary">{side}</Button></Tooltip>)}</div>;break;
    case 'tabs':view=<Tabs defaultValue="overview"><TabsList aria-label="Project sections"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="activity">Activity</TabsTrigger><TabsTrigger value="settings">Settings</TabsTrigger></TabsList><TabsContent value="overview"><div className="sample-card"><strong>A clear view of your project.</strong><p>Keep the important things in one place.</p></div></TabsContent><TabsContent value="activity"><div className="sample-card"><strong>Nothing gets lost.</strong><p>Updates, decisions, and small wins from your team.</p></div></TabsContent><TabsContent value="settings">{form}</TabsContent></Tabs>;break;
    case 'expandable-card':view=<ExpandableCard title="A little more room" description="Open the card to see its content." width={300} expandedWidth={540}><p>One surface grows around the detail. The surrounding layout follows without jumping.</p>{form}</ExpandableCard>;break;
    case 'breadcrumb':view=<Breadcrumb items={['Workspace','Projects','Brand system','Assets'].slice(0,page+1).map((label,index)=>({label,onClick:()=>setPage(index)}))}/>;break;
    case 'alert':view=<div className="example-stack"><Alert title="Changes saved" tone="success">Your project is up to date.</Alert><Alert title="Storage is almost full" tone="warning">Remove files or adjust your plan.</Alert><Alert title="Could not connect" tone="danger">Check your connection and try again.</Alert><Alert title="A new version is available" open={!active} onDismiss={()=>setActive(true)}>This alert can be dismissed.</Alert><Button variant="ghost" onClick={()=>setActive(false)}>Reset alerts</Button></div>;break;
    case 'toast':view=<div className="example-stack"><Button onClick={()=>setOpen(true)}>Show notification</Button><Toast title="Changes saved" description="Your project has been updated." open={open} onOpenChange={setOpen}/></div>;break;
    case 'toast-stack':view=<div className="toast-example"><div className="example-row"><Button onClick={()=>toast({title:'Project saved',description:'Everything is up to date.',type:'success',action:{label:'Undo',onClick:key=>update(key,{title:'Changes undone',type:'info',description:undefined,action:undefined})}})}>Save project</Button><Button variant="secondary" onClick={()=>toast({title:'Could not connect',description:'Try again in a moment.',type:'error'})}>Show error</Button><Button variant="ghost" onClick={()=>dismiss()}>Clear all</Button></div><ToastStack contained position="bottom-center"/></div>;break;
    case 'progress':view=<div className="example-stack"><Progress value={value} label="Uploading files" showValue/><div className="example-row"><Button variant="secondary" onClick={()=>setValue(v=>Math.max(0,v-15))}>Decrease</Button><Button onClick={()=>setValue(v=>Math.min(100,v+15))}>Increase</Button><Button variant="ghost" onClick={()=>setValue(0)}>Reset</Button></div><Progress label="Working"/></div>;break;
    case 'skeleton':view=<div className="example-stack"><Button variant="secondary" onClick={()=>setActive(!active)}>{active?'Show loading':'Show content'}</Button><Skeleton avatar lines={3} loading={!active}><div className="sample-card"><Avatar name={people[0].name} src={people[0].src}/><h3>{people[0].name}</h3><p>A finished profile replaces the loading placeholder.</p></div></Skeleton></div>;break;
    case 'badge':view=<div className="example-stack"><div className="example-row">{(['neutral','accent','success','warning','danger'] as const).map(tone=><Badge key={tone} tone={tone==='accent'?'info':tone}>{tone}</Badge>)}</div><div className="example-row"><Badge icon={<Check size={13}/>} tone="success">Published</Badge><Badge size="sm">Small</Badge><Badge>Medium</Badge></div></div>;break;
    case 'status-dot':view=<div className="example-stack">
      <div className="example-group">
        <p className="example-label">Presets</p>
        <div className="example-row">{dotStatuses.map(value=><StatusDot key={value} status={value}/>)}</div>
      </div>
      <div className="example-group">
        <p className="example-label">Interactive transition</p>
        <div className="example-row"><StatusDot status={dotStatus} announce/></div>
        <div className="example-row">{dotStatuses.map(value=><Button key={value} size="sm" variant={dotStatus===value?'primary':'secondary'} onClick={()=>setDotStatus(value)}>{value.charAt(0).toUpperCase()+value.slice(1)}</Button>)}</div>
      </div>
      <div className="example-group">
        <p className="example-label">Sizes</p>
        <div className="example-row">{(['sm','md','lg'] as const).map(size=><StatusDot key={size} status="online" size={size}/>)}</div>
      </div>
    </div>;break;
    case 'card':view=<Card title="A quieter workspace" description="A little room for the things that matter." media={photo(8)} avatar={<Avatar name={people[0].name} src={people[0].src} size="sm"/>} meta={people[0].name} status={active?'Saved just now':'Updated 2 hours ago'} action={<Button variant="secondary" onClick={()=>setActive(!active)}>{active?'Saved':'Save project'}</Button>} details={<div className="example-stack">{photo(8)}<p>Natural light, useful objects, and space to think.</p></div>}/>;break;
    case 'metric-card':view=<div className="example-stack"><MetricCard label="Active users" value={active?14820:12480} context="Last 30 days" change="+18.7%"/><Button variant="secondary" onClick={()=>setActive(!active)}>Update metric</Button></div>;break;
    case 'empty-state':view=<EmptyState title={active?'All caught up':'No projects yet'} description={active?'There is nothing else to do right now.':'Start something worth building.'} icon={<Inbox size={24}/>} action={<Button onClick={()=>setActive(!active)}><Plus size={16}/> {active?'Reset preview':'Create project'}</Button>}/>;break;
    case 'tree-view':view=<TreeView nodes={[{id:'project',label:'Brand system',icon:<Folder size={16}/>,children:[{id:'design',label:'Design',icon:<Folder size={16}/>,children:[{id:'colors',label:'Colors.fig',icon:<File size={16}/>},{id:'type',label:'Typography.fig',icon:<File size={16}/>} ]},{id:'readme',label:'README.md',icon:<File size={16}/>}]}]} defaultExpandedIds={['project']} onSelect={node=>setStatus(`${node.label} selected`)} aria-label="Project files"/>;break;
    case 'pagination':view=<div className="example-stack"><Pagination page={page} pageCount={20} onPageChange={setPage}/><p className="sample-caption">Page {page} of 20</p></div>;break;
    case 'filter-toolbar':view=<FilterToolbar filters={filters} onRemove={key=>setFilters(list=>list.filter(f=>f.id!==key))} onClearAll={()=>setFilters([])} addFilter={{fields:[{id:'status',label:'Status',options:['Planning','In progress','Done']},{id:'team',label:'Team',options:['Design','Engineering','Product']}],onAdd:filter=>setFilters(list=>[...list.filter(f=>f.id!==filter.id),filter])}}/>;break;
    case 'sortable-data-table':view=<SortableDataTable rows={projects} columns={tableColumns} rowKey="id" caption="Workspace projects" selectable defaultSort={{key:'name',direction:'asc'}}/>;break;
    case 'kbd':{
      const press=(keys:string)=>{
        setPressed(keys);
        window.clearTimeout(pressTimer.current);
        pressTimer.current=window.setTimeout(()=>setPressed(''),300);
      };
      view=<div className="example-stack">
        <div className="example-group">
          <p className="example-label">Shortcuts (press keys or click)</p>
          <div className="example-row">
            {['mod+k','mod+shift+p','mod+enter','esc'].map(keys=>{
              const trigger=()=>setStatus('Triggered: '+keys);
              return <button key={keys} type="button" style={{background:'none',border:0,padding:0}} onClick={()=>{press(keys);trigger();}}>
                <Kbd keys={keys} listen onTrigger={trigger} pressed={pressed===keys||pressed==='all'}/>
              </button>;
            })}
            <Button size="sm" variant="secondary" onClick={()=>press('all')}>Simulate press</Button>
          </div>
        </div>
        <div className="example-group">
          <p className="example-label">Platforms and sizes</p>
          <div className="example-row"><Kbd keys="mod+shift+k" platform="mac"/><Kbd keys="mod+shift+k" platform="pc"/></div>
          <div className="example-row">{(['sm','md','lg'] as const).map(size=><Kbd key={size} keys="mod+s" size={size}/>)}</div>
        </div>
      </div>;
      break;
    }
    case 'code-block':view=<CodeBlock code={code} filename="save-button.tsx" language="tsx" maxLines={5}/>;break;
    case 'reorderable-list':view=<ReorderableList items={reorder} onReorder={setReorder} label="Project priority"/>;break;
    case 'bottom-sheet':view=<BottomSheet trigger={<Button>Open sheet</Button>} title="Choose a destination" description="Drag between resting heights, or swipe down to dismiss."><div className="example-stack">{projects.map(project=><Button key={project.id} variant="secondary" onClick={()=>setStatus(project.name)}>{project.name}</Button>)}<BottomSheetClose asChild><Button>Done</Button></BottomSheetClose></div></BottomSheet>;break;
    case 'hover-card':view=<HoverCard content={<HoverCardProfile name={people[0].name} role={people[0].role} avatar={people[0].src} bio="Building useful things with care." stats={[{label:'Projects',value:12},{label:'Followers',value:'1.2k'}]}/>}><Button variant="ghost"><Avatar name={people[0].name} src={people[0].src} size="sm"/>{people[0].name}</Button></HoverCard>;break;
    case 'resizable-panels':view=<ResizablePanels label="Workspace layout"><ResizablePanel id="navigation" label="Navigation" defaultSize={25} minSize={15} collapsible><div className="panel-copy"><strong>Workspace</strong><p>Projects</p><p>Activity</p><p>Settings</p></div></ResizablePanel><ResizablePanel id="editor" label="Editor" defaultSize={50} minSize={25}><div className="panel-copy"><strong>Make room for your work.</strong><p>Drag either divider or use its keyboard controls.</p></div></ResizablePanel><ResizablePanel id="inspector" label="Inspector" defaultSize={25} minSize={15} collapsible><div className="panel-copy">Properties</div></ResizablePanel></ResizablePanels>;break;
    case 'usage-meter':view=<div className="example-stack"><UsageMeter label="Workspace storage" segments={[{id:'images',label:'Images',value:active?48:28},{id:'documents',label:'Documents',value:18},{id:'other',label:'Other files',value:12}]} limit={100} unit="GB"/><Button variant="secondary" onClick={()=>setActive(!active)}>Change usage</Button></div>;break;
    case 'onboarding-checklist':view=<OnboardingChecklist title="Make yourself at home" doneTitle="You are ready to go" steps={[{id:'profile',title:'Complete your profile',description:'Add a name and a little context.',actionLabel:'Complete profile',onAction:async()=>{await new Promise(r=>setTimeout(r,700));}},{id:'project',title:'Create your first project',actionLabel:'Create project',onAction:()=>{}},{id:'team',title:'Invite your team',actionLabel:'Send invitations',onAction:()=>{}}]} defaultCompleted={['profile']}/>;break;
    case 'image-compare':view=<ImageCompare before={photo(18,{style:{filter:'grayscale(1)'}})} after={photo(18)} labels={['Before','After']} aspectRatio="16 / 10"/>;break;
    case 'carousel':view=<Carousel label="Places to slow down" slideSize="72cqw" interval={5000}>{[8,9,10,11].map(index=><figure className="photo-slide" key={index}>{photo(index)}<figcaption>{photos[index].id.replaceAll('-',' ')}</figcaption></figure>)}</Carousel>;break;
    case 'card-stack':view=<CardStack items={photos.slice(18,23)} getKey={item=>item.id} getLabel={item=>item.id.replaceAll('-',' ')} renderCard={item=><figure className="decision-card"><img src={mediaUrl(item.src)} alt={item.alt}/><figcaption>{item.id.replaceAll('-',' ')}</figcaption></figure>} labels={{left:'Skip',right:'Keep'}} onDecide={(item,decision)=>setStatus(`${item.id}: ${decision}`)}/>;break;
    case 'timeline':view=<Timeline label="Project activity" now={now} events={[{id:'publish',at:now-120000,actor:people[0].name,title:'Published the new homepage',avatar:people[0].src,tone:'success',detail:<p>The updated design is ready for review.</p>},{id:'comment',at:now-3600000,actor:people[1].name,title:'Left a comment',avatar:people[1].src,detail:<p>Can we give the headline a little more room?</p>},{id:'create',at:now-86400000,title:'Project created',icon:<Plus size={16}/>} ]}/>;break;
    case 'user-menu':view=<UserMenu user={{name:people[0].name,email:'emma@example.com',plan:'Studio',avatarSrc:people[0].src}} showName onSignOut={say('Signed out in this preview')} items={[{label:'Workspace settings',icon:<Settings size={16}/>,onSelect:say('Settings selected')},{label:'Downloads',icon:<Download size={16}/>,onSelect:say('Downloads selected')}]}/>;break;
    case 'stepper':view=<div className="example-stack"><Stepper steps={[{id:'details',label:'Details',description:'Name your project'},{id:'team',label:'Team',description:'Invite collaborators'},{id:'launch',label:'Launch',description:'Make it happen'}]} current={value%4} onStepSelect={setValue}/><div className="example-row"><Button variant="secondary" onClick={()=>setValue(v=>(v+3)%4)}>Back</Button><Button onClick={()=>setValue(v=>(v+1)%4)}>Continue</Button></div></div>;break;
    case 'countdown':view=<div className="example-stack"><Countdown target={now+(active?30000:3*86400000+7260000)} label="Launch countdown"/><Button variant="secondary" onClick={()=>setActive(!active)}>Change target</Button><Countdown target={now+3600000} variant="compact" units={['hours','minutes','seconds']} label="Compact countdown"/></div>;break;
    case 'cookie-consent':view=<div className="cookie-example"><div className="sample-card"><h3>Your space on the web.</h3><p>Manage the preferences in this local preview.</p><Button variant="secondary" onClick={()=>cookie.current?.reset()}>Reset preferences</Button></div><CookieConsent ref={cookie} strategy="absolute" position="bottom" storageKey="atlas-arc-cookie-preview" showReopenButton/></div>;break;
    case 'announcement-bar':view=<div className="example-stack"><AnnouncementBar open={!active} onOpenChange={visible=>setActive(!visible)} messages={[{id:'release',message:'A new release is here.',action:{label:'View release',onClick:say('Release selected')}},{id:'workshop',message:'Join the next design workshop.',action:{label:'Save your place',onClick:say('Place saved')}}]} controls interval={6000}/><Button variant="ghost" onClick={()=>setActive(false)}>Reset announcement</Button></div>;break;
    case 'json-viewer':view=<JsonViewer data={{project:{id:'arc-launch',name:'Arc launch',published:true,budget:12400,tags:['design','motion','react'],owner:{name:people[0].name,email:'emma@example.com'},archivedAt:null},activity:projects}} rootName="workspace" searchable copyable defaultExpandDepth={2} maxHeight={420}/>;break;
    case 'tree-table':view=<TreeTable rows={treeRows} columns={[{id:'name',header:'Workspace',cell:data=>data.name,sortValue:data=>data.name},{id:'status',header:'Status',cell:data=>data.status}]} label="Workspace hierarchy" defaultExpanded={['design']} selectable/>;break;
    case 'chat-thread':view=<ChatThread label="Project chat" currentUserId={people[0].id} participants={people.slice(0,3).map(p=>({id:p.id,name:p.name,avatar:p.src}))} defaultMessages={[{id:'hello',authorId:people[1].id,text:'The new design is ready for review.',createdAt:now-3600000},{id:'reply',authorId:people[0].id,text:'Looks great. I left a few notes on the spacing.',createdAt:now-3500000,status:'read'}]} typing={[people[2].id]} readBy={{[people[1].id]:'reply'}} placeholder="Write a message…" onSend={()=>new Promise(resolve=>setTimeout(resolve,450))}/>;break;
    case 'billing-toggle':view=<div className="example-stack"><BillingToggle value={period} onValueChange={setPeriod}/><BillingPrice amount={period==='monthly'?20:16} currency="$" period="per month" was={period==='yearly'?20:undefined}/></div>;break;
    case 'scroll-area':view=<ScrollArea label="Project activity" maxHeight={300} scrollbars="always"><div className="example-stack">{Array.from({length:20},(_,index)=><div className="scroll-row" key={index}><Avatar name={people[index%people.length].name} src={people[index%people.length].src} size="sm"/><div><strong>{people[index%people.length].name}</strong><p>Updated the project · {index+1} min ago</p></div></div>)}</div></ScrollArea>;break;
    case 'comment-thread':view=<CommentThread title="Design feedback" currentUser={{id:people[0].id,name:people[0].name,avatar:people[0].src}} people={people.slice(0,4).map(p=>({id:p.id,name:p.name,avatar:p.src}))} defaultComments={[{id:'first',author:{id:people[1].id,name:people[1].name,avatar:people[1].src},body:'The new direction feels much clearer. Can we give the title a little more room?',createdAt:new Date(now-3600000).toISOString(),replies:[{id:'reply',author:{id:people[0].id,name:people[0].name,avatar:people[0].src},body:'Agreed. I will adjust the spacing in the next version.',createdAt:new Date(now-1800000).toISOString()}]}]}/>;break;
    case 'command-palette':view=open?<CommandPalette label="Project commands" autoFocus items={[{id:'new',label:'New project',group:'Projects',shortcut:'⌘ N',icon:<Plus size={16}/>},{id:'settings',label:'Workspace settings',group:'Workspace',icon:<Settings size={16}/>},{id:'archive',label:'Archive project',group:'Projects',icon:<Archive size={16}/> }]} onSelect={item=>{setStatus(`${item.label} selected`);setOpen(false);}} onClose={()=>setOpen(false)}/>:<Button variant="secondary" onClick={()=>setOpen(true)}>Open command palette</Button>;break;
    case 'notification-center':view=<NotificationCenter notifications={notifications} onReadChange={(item,read)=>setNotifications(list=>list.map(n=>n.id===item.id?{...n,read}:n))} onDismiss={item=>setNotifications(list=>list.filter(n=>n.id!==item.id))}/>;break;
  }
  return <><div className={`preview-content ${['sortable-data-table','tree-table','resizable-panels','image-compare','carousel','chat-thread','comment-thread','announcement-bar','cookie-consent','filter-toolbar'].includes(id)?'wide':''}`}>{view}</div><p className="preview-status" role="status">{status}</p></>;
}
