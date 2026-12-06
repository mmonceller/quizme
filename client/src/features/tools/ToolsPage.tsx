import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Segmented } from '@/components/ui';
import { NamePicker } from './namePicker/NamePicker';
import { NumberPicker } from './numberPicker/NumberPicker';
import { loadString, saveString } from './storage';

type Tool = 'names' | 'number';

export function ToolsPage() {
  const [tool, setTool] = useState<Tool>(() => (loadString('activeTool', 'names') === 'number' ? 'number' : 'names'));

  useEffect(() => saveString('activeTool', tool), [tool]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Tools"
        description="Pick a name, or draw a number to put on screen."
        actions={
          <Segmented
            value={tool}
            onChange={setTool}
            options={[
              { value: 'names', label: 'Names' },
              { value: 'number', label: 'Number' },
            ]}
          />
        }
      />
      {tool === 'names' ? <NamePicker /> : <NumberPicker />}
    </div>
  );
}
