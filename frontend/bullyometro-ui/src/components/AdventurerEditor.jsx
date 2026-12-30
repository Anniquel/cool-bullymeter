import React, { useMemo, useState } from 'react';
import { createAvatar } from '@dicebear/core';
import * as adventurer from '@dicebear/adventurer';

const EXCLUDED_OPTIONS = new Set([
  'seed',
  'base',
  'size',
  'radius',
  'rotate',
  'scale',
  'flip',
  'translateX',
  'translateY',
  'clip',
  'randomizeIds',
  'backgroundType',
]);

const thumbnailCache = new Map();

function getThumbnailUri(seed, optionName, value) {
  const cacheKey = `${seed}|${optionName}|${value}`;
  if (!thumbnailCache.has(cacheKey)) {
    thumbnailCache.set(
      cacheKey,
      createAvatar(adventurer, {
        seed: seed || 'Bullymetro',
        [optionName]: [value],
      }).toDataUri()
    );
  }
  return thumbnailCache.get(cacheKey);
}

export function AdventurerEditor({ initialConfig = {}, onConfigChange }) {
  const [config, setConfig] = useState({
    seed: 'Bullymetro',
    backgroundColor: ['b6e3f4'],
    ...initialConfig,
  });

  const avatarDataUri = useMemo(
    () => createAvatar(adventurer, config).toDataUri(),
    [config]
  );

  const updateConfig = (nextConfig) => {
    setConfig(nextConfig);
    onConfigChange?.(nextConfig);
  };

  const updateOption = (key, value, isArray) => {
    const nextConfig = {
      ...config,
      [key]: isArray ? (value ? [value] : []) : value,
    };

    if (value && ['glasses', 'earrings', 'features', 'hair'].includes(key)) {
      const probabilityKey = `${key}Probability`;
      if (
        Object.prototype.hasOwnProperty.call(properties, probabilityKey)
      ) {
        nextConfig[probabilityKey] = 100;
      }
    }

    if (!value && ['glasses', 'earrings', 'features', 'hair'].includes(key)) {
      const probabilityKey = `${key}Probability`;
      if (
        Object.prototype.hasOwnProperty.call(properties, probabilityKey)
      ) {
        nextConfig[probabilityKey] = 0;
      }
    }

    updateConfig(nextConfig);
  };

  const randomize = () => {
    updateConfig({
      seed: Math.random().toString(36).slice(2, 10),
      backgroundColor: ['b6e3f4'],
    });
  };

  const properties = adventurer.schema?.properties || {};

  const getArrayColor = (key, fallback) =>
    Array.isArray(config[key]) && config[key][0]
      ? `#${config[key][0].replace('#', '')}`
      : `#${fallback}`;

  const updateColor = (key, value) => {
    updateOption(key, value.replace('#', ''), true);
  };

  const OptionThumbnail = ({ optionName, value, selected, onSelect }) => {
    const previewUri = getThumbnailUri(config.seed, optionName, value);

    return (
      <button
        type="button"
        className={`avatar-option ${selected ? 'selected' : ''}`}
        onClick={() => onSelect(value)}
        title={value}
      >
        <img src={previewUri} alt={value} />
      </button>
    );
  };

  return (
    <div className="avatar-editor">
      <div className="avatar-preview">
        <img src={avatarDataUri} alt="Vista previa del avatar" />
        <button type="button" className="avatar-random" onClick={randomize}>
          🎲 Aleatorio
        </button>
      </div>

      <div className="avatar-controls">
        <label>
          Color de piel
          <input
            type="color"
            value={getArrayColor('skinColor', 'f2d3b1')}
            onChange={(event) => updateColor('skinColor', event.target.value)}
          />
        </label>

        <label>
          Color de cabello
          <input
            type="color"
            value={getArrayColor('hairColor', '2c1b18')}
            onChange={(event) => updateColor('hairColor', event.target.value)}
          />
        </label>

        <label>
          Color de fondo
          <input
            type="color"
            value={getArrayColor('backgroundColor', 'b6e3f4')}
            onChange={(event) => updateColor('backgroundColor', event.target.value)}
          />
        </label>

        {Object.entries(properties).map(([key, field]) => {
          if (
            EXCLUDED_OPTIONS.has(key) ||
            key.toLowerCase().includes('probability')
          ) return null;

          if (Array.isArray(field.enum)) {
            const current = Array.isArray(config[key]) ? config[key][0] : '';
            return (
              <fieldset className="avatar-option-group" key={key}>
                <legend>
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase())}
                </legend>
                <button
                  type="button"
                  className={`avatar-option random-option ${!current ? 'selected' : ''}`}
                  onClick={() => updateOption(key, '', true)}
                  title="Según semilla"
                >
                  <span>Auto</span>
                </button>
                {field.enum.map((value) => (
                  <OptionThumbnail
                    key={value}
                    optionName={key}
                    value={value}
                    selected={current === value}
                    onSelect={(selectedValue) => updateOption(key, selectedValue, true)}
                  />
                ))}
              </fieldset>
            );
          }

          if (field.type === 'number' || field.type === 'integer') {
            const value = typeof config[key] === 'number' ? config[key] : 50;
            return (
              <label key={key}>
                {key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase())}
                <input
                  type="range"
                  min={field.minimum ?? 0}
                  max={field.maximum ?? 100}
                  value={value}
                  onChange={(event) =>
                    updateOption(key, Number(event.target.value), false)
                  }
                />
              </label>
            );
          }

          if (field.type === 'array' && field.items?.type === 'string') {
            const enumValues = field.items.enum;
            if (enumValues) {
              const current = Array.isArray(config[key]) ? config[key][0] : '';
              return (
                <fieldset className="avatar-option-group" key={key}>
                  <legend>
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase())}
                  </legend>
                  <button
                    type="button"
                    className={`avatar-option random-option ${!current ? 'selected' : ''}`}
                    onClick={() => updateOption(key, '', true)}
                    title="Según semilla"
                  >
                    <span>Auto</span>
                  </button>
                  {enumValues.map((value) => (
                    <OptionThumbnail
                      key={value}
                      optionName={key}
                      value={value}
                      selected={current === value}
                      onSelect={(selectedValue) => updateOption(key, selectedValue, true)}
                    />
                  ))}
                </fieldset>
              );
            }
          }

          return null;
        })}

        <div className="avatar-credits">
          Avatar Adventurer por Lisa Wischofsky — CC BY 4.0
        </div>
      </div>
    </div>
  );
}
