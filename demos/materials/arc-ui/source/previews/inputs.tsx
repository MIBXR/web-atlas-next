import { useState } from 'react';
import { Volume2, VolumeX, PenTool, Code, Palette, Building2, AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline } from 'lucide-react';
import { Button } from '../upstream/registry/components/button/button';
import { FormField } from '../upstream/registry/components/form-field/form-field';
import { ToggleGroup, ToggleGroupItem } from '../upstream/registry/components/toggle-group/toggle-group';
import { Input } from '../upstream/registry/components/input/input';
import { Textarea } from '../upstream/registry/components/textarea/textarea';
import { PasswordField } from '../upstream/registry/components/password-field/password-field';
import { PasswordStrength } from '../upstream/registry/components/password-strength/password-strength';
import { SearchField } from '../upstream/registry/components/search-field/search-field';
import { ExpandingSearch } from '../upstream/registry/components/expanding-search/expanding-search';
import { InlineEdit } from '../upstream/registry/components/inline-edit/inline-edit';
import { NumberField } from '../upstream/registry/components/number-field/number-field';
import { MoneyInput } from '../upstream/registry/components/money-input/money-input';
import { PhoneInput } from '../upstream/registry/components/phone-input/phone-input';
import { ScrubInput } from '../upstream/registry/components/scrub-input/scrub-input';
import { TagInput } from '../upstream/registry/components/tag-input/tag-input';
import { MentionInput } from '../upstream/registry/components/mention-input/mention-input';
import { ShortcutRecorder, ShortcutList } from '../upstream/registry/components/shortcut-recorder/shortcut-recorder';
import { Select } from '../upstream/registry/components/select/select';
import { Combobox } from '../upstream/registry/components/combobox/combobox';
import { MultiSelect } from '../upstream/registry/components/multi-select/multi-select';
import { MorphSelect } from '../upstream/registry/components/morph-select/morph-select';
import { ChipGroup } from '../upstream/registry/components/chip-group/chip-group';
import { RadioGroup } from '../upstream/registry/components/radio-group/radio-group';
import { RadioCards } from '../upstream/registry/components/radio-cards/radio-cards';
import { Checkbox } from '../upstream/registry/components/checkbox/checkbox';
import { Switch } from '../upstream/registry/components/switch/switch';
import SegmentedControl from '../upstream/registry/components/segmented-control/segmented-control';
import { Rating } from '../upstream/registry/components/rating/rating';
import { Slider } from '../upstream/registry/components/slider/slider';
import { ElasticSlider } from '../upstream/registry/components/elastic-slider/elastic-slider';
import { RulerSlider } from '../upstream/registry/components/ruler-slider/ruler-slider';
import { RangeHistogramSlider } from '../upstream/registry/components/range-histogram-slider/range-histogram-slider';
import { Calendar } from '../upstream/registry/components/calendar/calendar';
import { DatePicker } from '../upstream/registry/components/date-picker/date-picker';
import { DateRangePicker } from '../upstream/registry/components/date-range-picker/date-range-picker';
import { TimePicker } from '../upstream/registry/components/time-picker/time-picker';
import { ColorPicker } from '../upstream/registry/components/color-picker/color-picker';
import { RichTextEditor } from '../upstream/registry/components/rich-text-editor/rich-text-editor';
import { SignaturePad } from '../upstream/registry/components/signature-pad/signature-pad';
import { FileDropzone } from '../upstream/registry/components/file-dropzone/file-dropzone';
import { FileUpload } from '../upstream/registry/components/file-upload/file-upload';
import { OtpInput } from '../upstream/registry/components/otp-input/otp-input';

export const inputIds=['input','textarea','password-field','password-strength','search-field','expanding-search','inline-edit','form-field','number-field','money-input','phone-input','scrub-input','tag-input','mention-input','shortcut-recorder','select','combobox','multi-select','morph-select','chip-group','radio-group','radio-cards','checkbox','switch','segmented-control','rating','toggle-group','slider','elastic-slider','ruler-slider','range-histogram-slider','calendar','date-picker','date-range-picker','time-picker','color-picker','rich-text-editor','signature-pad','file-dropzone','file-upload','otp-input'];
const teams=[{value:'design',label:'Design',description:'Shape the product experience.'},{value:'engineering',label:'Engineering',description:'Build what comes next.'},{value:'marketing',label:'Marketing',description:'Tell the story.'}];
const people=[{id:'emma',name:'Emma Wilson',role:'Product designer'},{id:'oliver',name:'Oliver Chen',role:'Engineer'},{id:'sofia',name:'Sofia Martinez',role:'Product manager'}];
const histogramData=Array.from({length:160},(_,i)=>30+(i*73%100)+Math.sin(i*1.7)*22);
const upload=async (_file:unknown,{onProgress,signal}:{onProgress:(n:number)=>void;signal:AbortSignal})=>{for(let progress=0;progress<=100;progress+=10){await new Promise(resolve=>setTimeout(resolve,140));if(signal.aborted)throw new DOMException('Cancelled','AbortError');onProgress(progress);}};

export function InputsPreview({id}:{id:string}){
  const [text,setText]=useState('');
  const [selected,setSelected]=useState('design');
  const [number,setNumber]=useState(40);
  const [checked,setChecked]=useState(true);
  const [tags,setTags]=useState(['Design','Motion']);
  const [multi,setMulti]=useState(['design']);
  const [title,setTitle]=useState('A little less friction');
  const [status,setStatus]=useState('');
  const [date,setDate]=useState(new Date(2026,10,12));
  const [time,setTime]=useState('10:30');
  const [color,setColor]=useState('#7c3aed');
  const [workspace,setWorkspace]=useState('design-system');
  const [bio,setBio]=useState('Building calm interfaces with motion.');
  const [bioError,setBioError]=useState(false);
  let view;
  switch(id){
    case 'input':view=<div className="example-stack"><Input label="Project name" placeholder="Give your project a name" value={text} onChange={e=>setText(e.target.value)}/><Input label="Email" type="email" defaultValue="hello@example.com" description="Your work email address."/><Input label="Validation" defaultValue="invalid address" error="Enter a valid email address."/><Input label="Unavailable" placeholder="Disabled input" disabled/></div>;break;
    case 'textarea':view=<div className="example-stack"><Textarea label="Project description" placeholder="What are you working on?" rows={3} value={text} onChange={e=>setText(e.target.value)} description="A short introduction to the project."/><Textarea label="With validation" defaultValue="A" error="Add a little more detail."/></div>;break;
    case 'password-field':view=<div className="example-stack"><PasswordField label="Password" defaultValue="a-secure-password" description="Use the eye to show or hide your password."/><PasswordField label="New password" placeholder="Choose a password"/></div>;break;
    case 'password-strength':view=<PasswordStrength label="Create password" value={text} onValueChange={setText} placeholder="Try a stronger password"/>;break;
    case 'search-field':view=<SearchField label="Search projects" value={text} onValueChange={setText} placeholder="Search by project name"/>;break;
    case 'expanding-search':view=<ExpandingSearch label="Search workspace" placeholder="Search projects and people" items={[{id:'brand',title:'Brand system',meta:'Updated today',group:'Projects'},{id:'website',title:'Website redesign',meta:'12 tasks',group:'Projects'},...people.map(p=>({id:p.id,title:p.name,meta:p.role,group:'People'}))]} suggestions={[{id:'brand',title:'Brand system',group:'Recent'}]} onSelect={item=>setStatus(`${item.title} selected`)}/>;break;
    case 'inline-edit':view=<div className="example-stack"><InlineEdit label="Project title" value={title} onSave={async value=>{await new Promise(r=>setTimeout(r,500));setTitle(value);}} variant="title"/><InlineEdit label="Project description" value={text||'Click to edit this description. Enter saves, Escape cancels.'} onSave={setText} multiline variant="body"/></div>;break;
    case 'form-field':{
      const error=!workspace?'Workspace name is required.'
        :workspace.includes(' ')?'Use letters, numbers, and hyphens only.'
        :workspace.length>24?'Keep it under 24 characters.':undefined;
      view=<div className="example-stack">
        <FormField label="Workspace name" required hint="Used in your workspace URL." maxLength={24} error={error} success={error?undefined:'Workspace name is available.'}>
          <Input label="" value={workspace} onChange={event=>setWorkspace(event.target.value)}/>
        </FormField>
        <div className="example-group">
          <FormField label="Short bio" optional hint="Shown on your public profile." maxLength={120} error={bioError?'Bio contains an unsupported link.':undefined}>
            <Textarea label="" value={bio} onChange={event=>setBio(event.target.value)}/>
          </FormField>
          <div className="example-row"><Button variant="secondary" onClick={()=>setBioError(!bioError)}>{bioError?'Clear error':'Simulate error'}</Button></div>
        </div>
      </div>;
      break;
    }
    case 'number-field':view=<div className="example-stack"><NumberField label="Team size" defaultValue={8} min={1} max={30} description="Drag the label, use the stepper, or type."/><NumberField label="Budget" defaultValue={2500} step={100} min={0} prefix="$" scrub/><NumberField label="Unavailable" defaultValue={3} disabled/></div>;break;
    case 'money-input':view=<MoneyInput label="Project budget" defaultValue={250000} defaultCurrency="USD" currencies={['USD','EUR','GBP','CHF','JPY']} description="Choose a currency or add a quick amount." onValueChange={(_value,details)=>setStatus(details.formatted)}/>;break;
    case 'phone-input':view=<PhoneInput label="Phone number" defaultCountry="US" preferredCountries={['US','GB','CH','DE']} validate description="Choose a country, then enter the local number." onValueChange={(value,details)=>setStatus(`${value} · ${details.status}`)}/>;break;
    case 'scrub-input':view=<div className="example-stack"><ScrubInput label="Width" defaultValue={240} min={0} max={1000} unit="px" units={['px','%','rem']}/><ScrubInput label="Rotation" defaultValue={45} min={0} max={360} wrap unit="°"/><ScrubInput label="Opacity" defaultValue={80} min={0} max={100} unit="%" track/></div>;break;
    case 'tag-input':view=<TagInput label="Project tags" value={tags} onValueChange={setTags} description="Type a tag and press Enter. Backspace removes the last tag."/>;break;
    case 'mention-input':view=<MentionInput people={people} channels={[{id:'design',name:'design',description:'Product design',members:12},{id:'general',name:'general',description:'Everyone',members:38}]} placeholder="Write a message. Type @ for people or # for channels." onMentionAdd={mention=>setStatus(`${mention.label} added`)} aria-label="Team message"/>;break;
    case 'shortcut-recorder':view=<div className="example-stack"><ShortcutRecorder label="Open command menu" defaultValue="Mod+K" resetValue="Mod+K" bindings={[{shortcut:'Mod+S',label:'Save changes'}]} description="Click Record, then press a key combination."/><ShortcutList label="Workspace shortcuts" groups={[{label:'General',items:[{label:'Command menu',shortcut:'Mod+K'},{label:'Save changes',shortcut:'Mod+S'},{label:'New project',shortcut:'Mod+Shift+N'}]}]} searchable/></div>;break;
    case 'select':view=<div className="example-stack"><Select label="Team" options={teams} defaultValue="design" description="Choose the team responsible for this project."/><Select label="Unavailable" options={teams} defaultValue="design" disabled/></div>;break;
    case 'combobox':view=<Combobox label="Assign owner" options={people.map(p=>({value:p.id,label:p.name}))} defaultValue="emma" description="Search by name, then select an owner."/>;break;
    case 'multi-select':view=<MultiSelect label="Teams" options={[...teams,{value:'research',label:'Research'},{value:'support',label:'Support'}]} value={multi} onValueChange={setMulti} maxVisible={2} description="Select more than one team."/>;break;
    case 'morph-select':view=<MorphSelect label="Workspace" items={[{label:'Your workspaces',options:[{value:'design',label:'Design studio',icon:<Palette size={16}/>,meta:'12 members'},{value:'engineering',label:'Engineering',icon:<Code size={16}/>,meta:'24 members'}]},{label:'Personal',options:[{value:'personal',label:'Personal projects',icon:<PenTool size={16}/>,meta:'Just you'}]}]} value={selected} onValueChange={setSelected} searchable/>;break;
    case 'chip-group':view=<ChipGroup label="Topics" options={[{value:'design',label:'Design'},{value:'motion',label:'Motion'},{value:'react',label:'React'},{value:'type',label:'Typography'},{value:'web',label:'Web'},{value:'code',label:'Code'}]} value={multi} onValueChange={setMulti} maxVisible={4}/>;break;
    case 'radio-group':view=<RadioGroup label="Team" options={teams} value={selected} onValueChange={setSelected}/>;break;
    case 'radio-cards':view=<RadioCards aria-label="Choose a workspace" defaultValue="studio" options={[{value:'personal',label:'Personal',description:'For your own projects',icon:<PenTool size={22}/>},{value:'studio',label:'Studio',description:'Build with a small team',icon:<Palette size={22}/>},{value:'business',label:'Business',description:'Across the organization',icon:<Building2 size={22}/>}]}/>;break;
    case 'checkbox':view=<div className="example-stack"><Checkbox label="Email notifications" description="Receive a summary of new activity." checked={checked} onCheckedChange={value=>setChecked(value===true)}/><Checkbox label="Indeterminate state" checked="indeterminate"/><Checkbox label="Unavailable option" disabled/></div>;break;
    case 'switch':view=<div className="example-stack"><Switch label="Email notifications" checked={checked} onCheckedChange={setChecked}/><Switch label="Marketing updates" defaultChecked/><Switch label="Unavailable" disabled/></div>;break;
    case 'segmented-control':view=<SegmentedControl label="Project view" value={selected} onValueChange={setSelected} options={[{value:'design',label:'Overview'},{value:'engineering',label:'Analytics'},{value:'marketing',label:'Activity'}]}/>;break;
    case 'rating':view=<div className="example-stack"><Rating label="How was your experience?" defaultValue={3} allowHalf showValue/><Rating label="Community rating" value={4.5} readOnly allowHalf size="sm"/></div>;break;
    case 'toggle-group':view=<div className="example-stack">
      <div className="example-group">
        <p className="example-label">Single selection</p>
        <div className="example-row">
          <ToggleGroup type="single" label="Text alignment" defaultValue="left">
            <ToggleGroupItem value="left" label="Align left"><AlignLeft size={16}/></ToggleGroupItem>
            <ToggleGroupItem value="center" label="Align center"><AlignCenter size={16}/></ToggleGroupItem>
            <ToggleGroupItem value="right" label="Align right"><AlignRight size={16}/></ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
      <div className="example-group">
        <p className="example-label">Multiple selection</p>
        <div className="example-row">
          <ToggleGroup type="multiple" label="Text formatting" defaultValue={['bold']}>
            <ToggleGroupItem value="bold" label="Bold"><Bold size={16}/></ToggleGroupItem>
            <ToggleGroupItem value="italic" label="Italic"><Italic size={16}/></ToggleGroupItem>
            <ToggleGroupItem value="underline" label="Underline"><Underline size={16}/></ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
      <div className="example-group">
        <p className="example-label">Small size with labels</p>
        <div className="example-row">
          <ToggleGroup type="single" size="sm" label="Time range" defaultValue="week">
            <ToggleGroupItem value="day">Day</ToggleGroupItem>
            <ToggleGroupItem value="week">Week</ToggleGroupItem>
            <ToggleGroupItem value="month">Month</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
    </div>;break;
    case 'slider':view=<div className="example-stack"><Slider label="Volume" value={number} onValueChange={setNumber} start={<VolumeX size={18}/>} end={<Volume2 size={18}/>} format={value=>`${value}%`}/><Slider label="Range" defaultValue={[20,75]} thumbLabels={['Minimum','Maximum']} marks={[0,25,50,75,100]}/><Slider label="Unavailable" defaultValue={35} disabled/></div>;break;
    case 'elastic-slider':view=<ElasticSlider label="Volume" value={number} onValueChange={setNumber} startIcon={<VolumeX size={18}/>} endIcon={<Volume2 size={18}/>} marks={[0,25,50,75,100]} format={value=>`${value}%`}/>;break;
    case 'ruler-slider':view=<RulerSlider label="Target weight" defaultValue={72} min={40} max={160} step={.1} majorEvery={10} unit="kg"/>;break;
    case 'range-histogram-slider':view=<RangeHistogramSlider label="Nightly price" data={histogramData} defaultValue={[40,100]} min={0} max={160} bins={32} format={value=>`$${value}`} thumbLabels={['Minimum price','Maximum price']}/>;break;
    case 'calendar':view=<div className="calendar-frame"><Calendar value={date} onChange={setDate} showToday/></div>;break;
    case 'date-picker':view=<DatePicker label="Launch date" value={date} onChange={value=>setDate(value!)} description="Pick the date for the review handoff." showToday/>;break;
    case 'date-range-picker':view=<DateRangePicker label="Reporting period" defaultValue={{start:new Date(2026,10,1),end:new Date(2026,10,14)}}/>;break;
    case 'time-picker':view=<TimePicker label="Review time" value={time} onChange={setTime} minuteStep={15} description="Local time for the review."/>;break;
    case 'color-picker':view=<div className="example-stack"><ColorPicker label="Brand color" value={color} onValueChange={setColor}/><div className="color-surface" style={{background:color}}><span>Live color preview</span></div></div>;break;
    case 'rich-text-editor':view=<RichTextEditor aria-label="Project brief" defaultMarkdown={'## A new way to work\n\nSelect text to format it. Add **bold ideas**, _quiet details_, or a [link](https://uiarc.dev).\n\n- Write something useful\n- Make it feel effortless'}/>;break;
    case 'signature-pad':view=<SignaturePad signer="Alex Morgan" label="Your signature" hint="Sign with your mouse, finger, or pen."/>;break;
    case 'file-dropzone':view=<FileDropzone label="Project files" description="Drop files here or choose from your device" onUpload={upload} defaultItems={[{id:'brief',name:'Project brief.pdf',size:128400,status:'uploaded'},{id:'preview',name:'Homepage.png',size:2457600,status:'failed',error:'Connection interrupted',retryable:true}]} maxSize={10*1024*1024}/>;break;
    case 'file-upload':view=<FileUpload label="Upload files" description="Choose a file or drop it here" onUpload={upload} multiple/>;break;
    case 'otp-input':view=<div className="example-stack"><OtpInput label="Verification code" value={text} onChange={setText} length={6} description="Enter any six digits to preview completion."/><OtpInput label="With validation" value="123456" error="That code has expired. Try another."/></div>;break;
  }
  return <><div className={`preview-content ${['signature-pad','rich-text-editor','file-dropzone','file-upload'].includes(id)?'wide':''}`}>{view}</div><p className="preview-status" role="status">{status}</p></>;
}
