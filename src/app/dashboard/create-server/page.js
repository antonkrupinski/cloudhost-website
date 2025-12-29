
"use client";
import { useState } from 'react';

const serverTypes = [
  { label: 'Minecraft', value: 'minecraft' },
  { label: 'Discord Bot', value: 'discord-bot' },
  { label: 'Website', value: 'website' },
  { label: 'FiveM (Coming Soon)', value: 'fivem', disabled: true },
  { label: 'Other', value: 'other' },
];

const languages = [
  'JavaScript',
  'Python',
  'Java',
  'C#',
  'Go',
  'Other',
];

export default function CreateServer() {
  const [type, setType] = useState('');
  const [language, setLanguage] = useState('');
  const [repo, setRepo] = useState('');
  const [files, setFiles] = useState(null);
  const [envVars, setEnvVars] = useState([{ key: '', value: '' }]);
  // TODO: Replace with real premium check from user session
  const isPremium = false; // Set to true for premium users

  const handleEnvVarChange = (idx, field, value) => {
    setEnvVars(vars => vars.map((v, i) => i === idx ? { ...v, [field]: value } : v));
  };
  const addEnvVar = () => setEnvVars(vars => [...vars, { key: '', value: '' }]);
  const removeEnvVar = idx => setEnvVars(vars => vars.filter((_, i) => i !== idx));

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white cool-card">
      <h1 className="text-3xl font-bold mb-6">Create a Server</h1>
      <form className="bg-gray-800 p-8 flex flex-col gap-6 w-full max-w-md cool-card cool-form">
        <label>
          <span className="block mb-2">What do you want to host?</span>
          <select
            className="w-full p-2 rounded bg-gray-700"
            value={type}
            onChange={e => setType(e.target.value)}
            required
          >
            <option value="">Select type</option>
            {serverTypes.map(opt => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>{opt.label}</option>
            ))}
          </select>
        </label>
        {type !== 'fivem' && (
          <>
            {type === 'website' && (
              <label>
                <span className="block mb-2">Site Name (URL path, e.g. mysite)</span>
                <input
                  className="w-full p-2 rounded bg-gray-700"
                  type="text"
                  placeholder="mysite"
                  value={repo ? repo.split('/').pop().replace(/\.git$/, '') : ''}
                  onChange={e => {}}
                  name="siteName"
                  required
                />
              </label>
            )}
            <label>
              <span className="block mb-2">Choose coding language</span>
              <select
                className="w-full p-2 rounded bg-gray-700"
                value={language}
                onChange={e => setLanguage(e.target.value)}
                required
              >
                <option value="">Select language</option>
                {languages.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </label>
          </>
        )}
        <label>
          <span className="block mb-2">GitHub Repo (optional)</span>
          <input
            className="w-full p-2 rounded bg-gray-700"
            type="url"
            placeholder="https://github.com/username/repo"
            value={repo}
            onChange={e => setRepo(e.target.value)}
          />
        </label>
        <label>
          <span className="block mb-2">Or upload files</span>
          <input
            className="w-full p-2 rounded bg-gray-700"
            type="file"
            multiple
            onChange={e => setFiles(e.target.files)}
          />
        </label>
        {type === 'discord-bot' && (
          <div className="bg-gray-700 p-4 rounded cool-card">
            <span className="block mb-2 font-semibold">Environment Variables</span>
            {envVars.map((env, idx) => (
              <div key={idx} className="flex gap-2 mb-2">
                <input
                  className="flex-1 p-2 rounded bg-gray-600"
                  placeholder="KEY"
                  value={env.key}
                  onChange={e => handleEnvVarChange(idx, 'key', e.target.value)}
                />
                <input
                  className="flex-1 p-2 rounded bg-gray-600"
                  placeholder="VALUE"
                  value={env.value}
                  onChange={e => handleEnvVarChange(idx, 'value', e.target.value)}
                />
                <button type="button" onClick={() => removeEnvVar(idx)} className="px-2 bg-red-600 rounded cool-btn">-</button>
              </div>
            ))}
            <button type="button" onClick={addEnvVar} className="px-3 py-1 bg-green-600 rounded cool-btn">Add Variable</button>
          </div>
        )}
        {type === 'fivem' && !isPremium && (
          <div className="text-center text-yellow-400 font-bold mb-2">Premium is required to deploy a FiveM server.</div>
        )}
        <button
          type="submit"
          className="w-full py-3 cool-btn mt-4"
          disabled={type === 'fivem' && !isPremium}
          style={type === 'fivem' && !isPremium ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
        >
          Finish & Deploy
        </button>
      </form>
    </main>
  );
}
