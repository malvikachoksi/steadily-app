import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { Chip, ChipRow, Field, FormScreen, Panel, PhotoRow, TextField } from '@/components/common/form';
import { GradientButton } from '@/components/common/gradient-button';
import { createGroup, updateGroup, useContacts, useGroup } from '@/store/groups-store';
import { colors } from '@/theme';

export default function GroupFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useGroup(id);
  const contacts = useContacts();
  const [name, setName] = useState(existing?.name ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [image, setImage] = useState(existing?.image ? [existing.image] : []);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  const search = query.trim().toLowerCase().replace(/^@/, '');
  const matches = contacts.filter(
    (c) => !c.blocked && (c.name.toLowerCase().includes(search) || c.username.includes(search)),
  );
  const canSave = name.trim().length > 0 && (!!existing || selected.length > 0);

  const save = () => {
    if (existing) {
      updateGroup(existing.id, { name: name.trim(), description: description.trim(), image: image[0] });
      router.back();
    } else {
      const newId = createGroup({
        name: name.trim(),
        description: description.trim(),
        image: image[0],
        memberIds: selected,
      });
      router.replace(`/groups/${newId}`);
    }
  };

  return (
    <FormScreen
      title={existing ? 'Edit Group' : 'New Private Group'}
      footer={
        <GradientButton
          label={existing ? 'Save Changes' : 'Send Invitations'}
          icon="check-circle"
          to={colors.deepAmethyst}
          disabled={!canSave}
          onPress={save}
        />
      }>
      <Panel>
        <Field label="Group name">
          <TextField value={name} onChangeText={setName} placeholder="Family Group" autoFocus={!existing} />
        </Field>
        <Field label="Group image">
          <PhotoRow photos={image} onChange={setImage} max={1} />
        </Field>
        <Field label="Description">
          <TextField value={description} onChangeText={setDescription} placeholder="What is this group for?" />
        </Field>
      </Panel>

      {!existing && (
        <Panel>
          <Field label={`Invite people (${selected.length} selected)`}>
            <TextField value={query} onChangeText={setQuery} placeholder="Search contacts or @username" autoCapitalize="none" />
          </Field>
          <ChipRow>
            {matches.map((c) => {
              const active = selected.includes(c.id);
              return (
                <Chip
                  key={c.id}
                  label={c.name}
                  icon={active ? 'check' : 'person-add'}
                  active={active}
                  onPress={() =>
                    setSelected((prev) => (active ? prev.filter((x) => x !== c.id) : [...prev, c.id]))
                  }
                />
              );
            })}
          </ChipRow>
          {matches.length === 0 && <Text>No contacts match.</Text>}
        </Panel>
      )}
    </FormScreen>
  );
}
