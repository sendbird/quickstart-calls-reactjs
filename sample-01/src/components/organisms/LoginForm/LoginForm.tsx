import { ErrorMessage } from 'components/atoms/Toast';
import { useLocation } from 'react-use';
import styled from 'styled-components';
import { useHistory } from 'react-router-dom';

import Button from 'components/atoms/Button';
import Input, { useTextInput } from 'components/atoms/Input';
import { useSbCalls } from 'lib/sendbird-calls';
import { SoundType } from 'sendbird-calls';
import type { AuthOption } from 'sendbird-calls';
import { toast } from 'react-toastify';
import storage from 'lib/storage';
import * as fonts from 'styles/fonts';

import { media } from 'utils';

const FormContainer = styled.form`
  width: 100%;
  box-sizing: border-box;
  padding: 0 24px;
  background-color: var(--white);
  
  ${Input} {
    margin-bottom: 16px;
  }
  
  ${media.main} {
    max-width: 500px;
    border: solid 1px #dee2f2;
    border-radius: 4px;
    padding: 0 48px;
  }
`;

const InputLabel = styled.label`
  ${fonts.small};
  ${fonts.heavy};
  height: 12px;
  display: inline-block;
  margin-top: 6px;
  margin-bottom: 6px;
  &:first-of-type {
    margin-top: 38px;
  }
`;

const LoginButton = styled(Button)`
  ${fonts.normal};
  ${fonts.demi};
  color: var(--white);
  width: 100%;
  margin-bottom: 40px;
`;

interface LoginFormProps {}
const LoginForm = (props: LoginFormProps) => {
  const sbCalls = useSbCalls();
  const history = useHistory();
  const query = new URLSearchParams(useLocation().search);
  let authArgs: any = {};
  const authQuery = query.get('q');
  if (authQuery) {
    try {
      authArgs = JSON.parse(atob(authQuery));
    } catch(e) {}
  }

  const stored = storage.getItem('sbCalls');

  const APP_ID = authArgs.app_id || stored?.appId || process.env.REACT_APP_APP_ID || '';
  const USER_ID = authArgs.user_id || stored?.userId || process.env.REACT_APP_USER_ID || '';
  const ROOM_ID = authArgs.room_id || '';

  const [appId, appIdInput] = useTextInput({ id: 'appIdInput', initValue: APP_ID });
  const [userId, userIdInput] = useTextInput({ id: 'userIdInput', initValue: USER_ID });
  // Keep the access token in memory only. Don't read it from the URL, storage, or environment variables.
  const [accessToken, accessTokenInput] = useTextInput({ id: 'accessTokenInput', type: 'password', autoComplete: 'off' });

  const login = () => {
    if (!appId || !userId || !accessToken) {
      toast.error(<ErrorMessage message={`Enter an app ID, a user ID, and an access token.`} />, { autoClose: 2000 });
      return;
    }
    const option: AuthOption = { userId, accessToken };
    sbCalls.init(appId);
    sbCalls.addDirectCallSound(SoundType.DIALING, '/sounds/Dialing.mp3');
    sbCalls.addDirectCallSound(SoundType.RINGING, '/sounds/Ringing.mp3');
    sbCalls.addDirectCallSound(SoundType.RECONNECTING, '/sounds/Reconnecting.mp3');
    sbCalls.addDirectCallSound(SoundType.RECONNECTED, '/sounds/Reconnected.mp3');
    return sbCalls.auth(option)
      .then(user => {
        storage.setItem('sbCalls', { appId, userId });
        history.push( `${query.get('referrer') ? query.get('referrer') + `?room_id=${ROOM_ID}` : '/'}`);
      })
      .catch(error => {
        toast.error(<ErrorMessage message={`Check entered information and try again.`} />, { autoClose: 2000 });
      })
  }

  return (
    <FormContainer>
      <InputLabel htmlFor="appIdInput">App ID</InputLabel>
      {appIdInput}
      <InputLabel htmlFor="userIdInput">User ID</InputLabel>
      {userIdInput}
      <InputLabel htmlFor="accessTokenInput">Access token</InputLabel>
      {accessTokenInput}
      <LoginButton
        primary
        size="mid"
        onClick={() => login()}
      >
        Sign in
      </LoginButton>
    </FormContainer>
  );
};

export default LoginForm;
