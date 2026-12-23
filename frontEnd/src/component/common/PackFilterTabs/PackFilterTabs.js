import React from "react";
import classNames from "classnames/bind";
import styles from "./PackFilterTabs.module.css";

const cx = classNames.bind(styles);

function PackFilterTabs({ tabs, activeTab, onChange }) {
    return (
        <div className={cx("filterBar")}>
            {tabs.map((tab) => (
                <button
                    key={tab.key}
                    type="button"
                    onClick={() => onChange(tab.key)}
                    className={cx("tabBtn", { tabActive: activeTab === tab.key })}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );
}

export default PackFilterTabs;