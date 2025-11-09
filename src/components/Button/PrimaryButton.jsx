import React from "react";
import styles from "./PrimaryButton.module.css";

export default function PrimaryButton({ label="Submit", onClick=()=>{}, disabled=false }){
  return <button className={styles.btn} onClick={onClick} disabled={disabled}>{label}</button>;
}
