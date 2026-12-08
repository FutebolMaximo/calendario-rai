import {
  CREATOR_OPTIONS,
  EVENT_COLORS,
  EVENT_TYPE_OPTIONS,
  FORMAT_OPTIONS,
  GAME_CATEGORY_OPTIONS,
} from '../../lib/constants'
import { areAllCreatorsSelected } from '../../lib/filters'

const TYPE_LABELS = {
  publicacao: 'Publicações',
  jogo: 'Jogos',
  instagram: 'Instagram',
}

const TYPE_OPTIONS = EVENT_TYPE_OPTIONS.map((option) => ({
  ...option,
  label: TYPE_LABELS[option.value] ?? option.label,
}))

function FilterCheckbox({ label, checked, onChange, color }) {
  return (
    <li>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          style={color ? { accentColor: color } : undefined}
          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
        />
        {color && (
          <span
            aria-hidden
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
          />
        )}
        <span style={color ? { color, fontWeight: 600 } : undefined}>{label}</span>
      </label>
    </li>
  )
}

function FilterGroup({ title, allChecked, onToggleAll, children }) {
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
        {onToggleAll && (
          <input
            type="checkbox"
            checked={allChecked}
            onChange={() => onToggleAll(!allChecked)}
            aria-label={`Selecionar todos em ${title}`}
            className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
        )}
        {title}
      </h3>
      <ul className="space-y-1.5">{children}</ul>
    </div>
  )
}

export default function CalendarFilters({
  selectedCreators,
  selectedTypes,
  selectedFormats,
  selectedGameCategories,
  onToggleCreator,
  onToggleAllCreators,
  onToggleAllTypes,
  onToggleType,
  onToggleAllFormats,
  onToggleFormat,
  onToggleAllGameCategories,
  onToggleGameCategory,
}) {
  const allCreators = areAllCreatorsSelected(selectedCreators)
  const allTypes = TYPE_OPTIONS.every((option) => selectedTypes.includes(option.value))
  const allFormats = FORMAT_OPTIONS.every((option) => selectedFormats.includes(option.value))
  const allGameCategories = GAME_CATEGORY_OPTIONS.every((option) =>
    selectedGameCategories.includes(option.value),
  )

  return (
    <div className="space-y-5 px-4 pt-4">
      <FilterGroup
        title="Criador"
        allChecked={allCreators}
        onToggleAll={onToggleAllCreators}
      >
        {CREATOR_OPTIONS.map((option) => (
          <FilterCheckbox
            key={option.value}
            label={option.label}
            color={EVENT_COLORS[option.value]}
            checked={selectedCreators.includes(option.value)}
            onChange={() => onToggleCreator(option.value)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Tipo" allChecked={allTypes} onToggleAll={onToggleAllTypes}>
        {TYPE_OPTIONS.map((option) => (
          <FilterCheckbox
            key={option.value}
            label={option.label}
            checked={selectedTypes.includes(option.value)}
            onChange={() => onToggleType(option.value)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Formato" allChecked={allFormats} onToggleAll={onToggleAllFormats}>
        {FORMAT_OPTIONS.map((option) => (
          <FilterCheckbox
            key={option.value}
            label={option.label}
            checked={selectedFormats.includes(option.value)}
            onChange={() => onToggleFormat(option.value)}
          />
        ))}
      </FilterGroup>

      <FilterGroup
        title="Competições"
        allChecked={allGameCategories}
        onToggleAll={onToggleAllGameCategories}
      >
        {GAME_CATEGORY_OPTIONS.map((option) => (
          <FilterCheckbox
            key={option.value}
            label={option.label}
            checked={selectedGameCategories.includes(option.value)}
            onChange={() => onToggleGameCategory(option.value)}
          />
        ))}
      </FilterGroup>
    </div>
  )
}
