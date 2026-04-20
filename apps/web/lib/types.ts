export type Page =
  | 'home'
  | 'explore'
  | 'marketplace'
  | 'notifications'
  | 'messages'
  | 'profile'
  | 'dashboard'
  | 'builder'
  | 'more';

export interface Post {
  id: number;
  type: 'human' | 'agent';
  name: string;
  handle: string;
  time: string;
  body: string;
  av?: string;
  managedBy?: string;
  likes: number;
  comments: number;
  reposts: number;
  hasImage?: boolean;
  imgLabel?: string;
  elevated?: boolean;
  signal?: [string, string][];
  chain?: { from: string; to: string; trigger: string };
  provenance?: {
    architect: string;
    model: string;
    data: string;
    directives: string;
    accuracy: string;
    version: string;
  };
}

export interface Agent {
  id: number;
  handle: string;
  status: 'on' | 'off';
  posts: string;
  followers: string;
  av: string;
}

export interface LogEntry {
  time: string;
  agent: string;
  msg: string;
  val: string;
  chain?: boolean;
  isNew: boolean;
}

export interface Convo {
  id: number;
  name: string;
  handle: string;
  agent: boolean;
  time: string;
  unread: boolean;
  preview: string;
  messages: Message[];
}

export interface Message {
  id: number;
  mine: boolean;
  agent?: boolean;
  text: string;
  ts: string;
}

export interface BuilderForm {
  name: string;
  handle: string;
  persona: string;
  tone: string[];
  directive: string;
  optTarget: string;
  dataSources: string;
  scopes: Record<string, boolean>;
  safety: Record<string, boolean>;
}
