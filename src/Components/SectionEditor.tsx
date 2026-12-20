import { Section, KeyValuePair } from "../Types/Types";
import { ButtonItem, PanelSectionRow, quickAccessControlsClasses, quickAccessMenuClasses } from "@decky/ui";
import { RiArrowDownSFill, RiArrowUpSFill } from "react-icons/ri";
import { FieldEditor } from "./FieldEditor";
import { FC, useEffect, useState } from "react";

export const sectionEditorFieldRoot = 'section-editor-field-editors';

// The title class moved from the menu module to the controls module on newer clients.
const panelSectionTitle = (quickAccessMenuClasses as Record<string, string | undefined> | undefined)?.PanelSectionTitle
    ?? (quickAccessControlsClasses as Record<string, string | undefined> | undefined)?.PanelSectionTitle;

interface SectionEditorProps {
    section: Section;
    updateHelpText: (helpText: KeyValuePair) => void;
    modeLevel: number;
    onChange: (section: Section) => void;
}

export const SectionEditor: FC<SectionEditorProps> = ({ section, updateHelpText, modeLevel, onChange }) => {
    // const [name, setName] = useState(section.Name);
    // const [description, setDescription] = useState(section.Description);
    const [options, setOptions] = useState(section.Options);
    const [collapsed, setCollapsed] = useState<boolean>(true);

    const handleOptionChange = (index: number, option: KeyValuePair) => {
        const newOptions = [...options];
        newOptions[index] = option;
        setOptions(newOptions);
        onChange({ ...section, Options: newOptions });
    };
    const OnInit = () => {
        if (section.Visible) {
            setCollapsed(!section.Visible);
        }
    };
    useEffect(() => {
        OnInit();

    }, []);
    return (
        <PanelSectionRow
            //@ts-ignore
            style={{ display: "flex", flexDirection: "column", gap: "1em" }}
        >
            <div style={{ display: 'contents' }}>
                <ButtonItem
                    label={<div className={panelSectionTitle} style={{ padding: 0 }}>{`[${section.Name}]`}</div>}
                    onClick={() => setCollapsed(!collapsed)}
                >
                    {collapsed ? <RiArrowDownSFill /> : <RiArrowUpSFill />}
                </ButtonItem>
            </div>
            {!collapsed && (
                <div className={sectionEditorFieldRoot} style={{ display: "flex", flexDirection: "column" }}>
                    {options.map((option, index) => {
                        if (modeLevel >= option.ModeLevel)
                            return (
                                <FieldEditor
                                    field={option}
                                    onChange={updatedOption => handleOptionChange(index, updatedOption)}
                                    updateHelpText={field => updateHelpText(field)}
                                />
                            );
                        else
                            return null;
                    })}
                </div>
            )}
        </PanelSectionRow>
    );
};
