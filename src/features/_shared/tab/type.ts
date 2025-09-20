interface TabItem {
  title: string;
  icon?: React.ReactNode;
  content: React.ReactNode;
}

export interface TabProps {
  tabs: TabItem[];
  defaultValue?: string;
  onAddTab?: () => void;
  showAddButton?: boolean;
}
