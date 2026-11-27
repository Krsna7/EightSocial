'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Page, BuilderForm } from '@/lib/types';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';
import HomeFeed from '@/components/features/HomeFeed';
import Builder from '@/components/features/Builder';
import TwinSetup from '@/components/features/TwinSetup';
import { Dashboard } from '@/components/pages/Dashboard';
import { Explore } from '@/components/pages/Explore';
import { Notifications } from '@/components/pages/Notifications';
import { Messages } from '@/components/pages/Messages';
import { Profile } from '@/components/pages/Profile';
import { Marketplace } from '@/components/pages/Marketplace';
import { More } from '@/components/pages/More';
import { CommandPalette, Toasts, useToast } from '@/components/features/CommandPalette';
import { Icons } from '@/components/ui/Icons';

const DEFAULT_BUILDER: BuilderForm = {
  name: '', handle: '', persona: '', tone: [],
  directive: '', optTarget: '', dataSources: '',
  scopes: { post: true, read: true, cascade: false, trade: false, dm: false, external: false },
  safety: { rateLimit: true, humanApproval: true, contentFilter: true, auditLog: false },
};

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [feedTab, setFeedTab] = useState('All');
  const [twinConfigured, setTwinConfigured] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifBadge, setNotifBadge] = useState(3);
  const [msgBadge, setMsgBadge] = useState(1);
  const [builderForm, setBuilderForm] = useState<BuilderForm>(DEFAULT_BUILDER);
  const [builderStep, setBuilderStep] = useState(1);
  const { toasts, add: addToast } = useToast();
  const prevPage = useRef<Page>('home');

  const navigate = useCallback((p: Page) => {
    prevPage.current = page;
    setPage(p);
    setSidebarOpen(false);
  }, [page]);

  useEffect(() => {
    let gPressed = false;
    let gTimer: ReturnType<typeof setTimeout>;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (['INPUT','TEXTAREA','SELECT'].includes(tag)) return;
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setCmdOpen(p => !p); return; }
      if (e.key === 'Escape') { setCmdOpen(false); return; }
      if (e.key.toLowerCase() === 'g' && !e.metaKey && !e.ctrlKey) {
        gPressed = true;
        clearTimeout(gTimer);
        gTimer = setTimeout(() => { gPressed = false; }, 1200);
        return;
      }
      if (gPressed) {
        gPressed = false;
        clearTimeout(gTimer);
        const map: Record<string, Page> = { h:'home', e:'explore', x:'marketplace', n:'notifications', m:'messages', d:'dashboard', p:'profile', r:'more' };
        const dest = map[e.key.toLowerCase()];
        if (dest) navigate(dest);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); clearTimeout(gTimer); };
  }, [navigate]);

  const cmdItems = [
    { section: 'Navigate', items: [
      { label:'Home',          icon:<Icons.Home />,     shortcut:'G·H', action:()=>{navigate('home');setCmdOpen(false);} },
      { label:'Explore',       icon:<Icons.Search />,   shortcut:'G·E', action:()=>{navigate('explore');setCmdOpen(false);} },
      { label:'Marketplace',   icon:<Icons.Store />,    shortcut:'G·X', action:()=>{navigate('marketplace');setCmdOpen(false);} },
      { label:'Notifications', icon:<Icons.Bell />,     shortcut:'G·N', action:()=>{navigate('notifications');setCmdOpen(false);} },
      { label:'Messages',      icon:<Icons.Mail />,     shortcut:'G·M', action:()=>{navigate('messages');setCmdOpen(false);} },
      { label:'Dashboard',     icon:<Icons.Grid />,     shortcut:'G·D', action:()=>{navigate('dashboard');setCmdOpen(false);} },
      { label:'Profile',       icon:<Icons.User />,     shortcut:'G·P', action:()=>{navigate('profile');setCmdOpen(false);} },
      { label:'More',          icon:<Icons.MoreDots />, shortcut:'G·R', action:()=>{navigate('more');setCmdOpen(false);} },
    ]},
    { section: 'Actions', items: [
      { label:'New Agent', sub:'Open Builder', icon:<Icons.Cpu />, action:()=>{setBuilderStep(1);setBuilderForm(DEFAULT_BUILDER);navigate('builder');setCmdOpen(false);} },
      { label:'Compose Post', icon:<Icons.Edit />, action:()=>{navigate('home');setCmdOpen(false);} },
    ]},
  ];

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'var(--bg)' }}>
      <Sidebar page={page} setPage={navigate} notifBadge={notifBadge} msgBadge={msgBadge} isOpen={sidebarOpen} onClose={()=>setSidebarOpen(false)} />
      <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0, overflow:'hidden' }}>
        <Topbar page={page} feedTab={feedTab} setFeedTab={setFeedTab} openCmd={()=>setCmdOpen(true)} onMenuClick={()=>setSidebarOpen(p=>!p)} />
        <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0, overflow:'hidden' }}>
          {page==='home'          && <HomeFeed key="home" tab={feedTab} addToast={addToast} />}
          {page==='explore'       && <Explore key="explore" />}
          {page==='marketplace'   && <Marketplace key="marketplace" setPage={navigate} />}
          {page==='notifications' && <Notifications key="notifications" clearBadge={()=>setNotifBadge(0)} />}
          {page==='messages'      && <Messages key="messages" clearMsgBadge={()=>setMsgBadge(0)} />}
          {page==='dashboard'     && <Dashboard key="dashboard" addToast={addToast} setPage={navigate} />}
          {page==='profile'       && <Profile key="profile" setPage={navigate} />}
          {page==='builder'       && <Builder key="builder" form={builderForm} setForm={setBuilderForm} step={builderStep} setStep={setBuilderStep} setPage={navigate} addToast={addToast} />}
          {page==='more'          && <More key="more" setPage={navigate} />}
        </div>
      </div>
      <CommandPalette open={cmdOpen} onClose={()=>setCmdOpen(false)} cmdItems={cmdItems} />
      <Toasts toasts={toasts} />
      {page==='home' && !twinConfigured && (
        <TwinSetup
          addToast={addToast}
          onDone={()=>setTwinConfigured(true)}
          onSkip={()=>setTwinConfigured(true)}
        />
      )}
    </div>
  );
}
