import { router } from 'expo-router';
import { useState } from 'react';

import { Field, FormScreen, Panel, TextField } from '@/components/common/form';
import { GradientButton } from '@/components/common/gradient-button';
import { updateProfile, useProfile } from '@/store/profile-store';
import { colors } from '@/theme';

export default function EditProfileScreen() {
  const profile = useProfile();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [username, setUsername] = useState(profile.username);
  const canSave = name.trim().length > 0 && email.includes('@') && username.trim().length > 0;

  const save = () => {
    updateProfile({ name: name.trim(), email: email.trim(), username: username.trim() });
    router.back();
  };

  return (
    <FormScreen
      title="Edit Profile"
      footer={
        <GradientButton label="Save Changes" icon="check-circle" to={colors.deepAmethyst} disabled={!canSave} onPress={save} />
      }>
      <Panel>
        <Field label="Name">
          <TextField value={name} onChangeText={setName} />
        </Field>
        <Field label="Email">
          <TextField value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        </Field>
        <Field label="Username">
          <TextField value={username} onChangeText={setUsername} autoCapitalize="none" />
        </Field>
      </Panel>
    </FormScreen>
  );
}
