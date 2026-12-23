import os

def fix_tml_matrix_all_thousands(input_file, output_file):
    print(f"开始处理文件: {input_file}")

    with open(input_file, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    target_length = None
    in_layer = False
    fixed_count = 0

    with open(output_file, 'w', encoding='utf-8') as f:
        for line_idx, line in enumerate(lines):
            stripped_line = line.strip()

            if stripped_line == "layer":
                in_layer = True
                f.write(line)
                continue
            elif stripped_line == "endlayer":
                in_layer = False
                f.write(line)
                continue

            if in_layer:
                if not stripped_line:
                    f.write(line)
                    continue

                elements = stripped_line.split(',')

                if target_length is None:
                    target_length = len(elements)
                    print(f"-> 成功获取标准矩阵行长度: {target_length} 个元素/逗号")

                while len(elements) > target_length:
                    found_bug = False

                    for i in range(len(elements) - 1):
                        if elements[i] == '1' and len(elements[i+1]) == 3 and elements[i+1].isdigit():
                            merged_id = elements[i] + elements[i+1]
                            elements[i] = merged_id
                            del elements[i+1]

                            found_bug = True
                            fixed_count += 1
                            break

                    if not found_bug:
                        print(f"[警告] 第 {line_idx + 1} 行长度异常 ({len(elements)} > {target_length})，请手动核查。")
                        break

                f.write(",".join(elements) + "\n")
            else:
                f.write(line)

    print(f"\n处理完成！共修复了 {fixed_count} 处被错分的千位级 Rule ID。")
    print(f"已在桌面生成修复后的文件: {output_file}")

if __name__ == "__main__":
    desktop_path = os.path.join(os.path.expanduser("~"), "Desktop")

    INPUT_FILE = os.path.join(desktop_path, "Suspended_fission_center.tml")
    OUTPUT_FILE = os.path.join(desktop_path, "Suspended_fission_center_fixed.tml")

    if os.path.exists(INPUT_FILE):
        fix_tml_matrix_all_thousands(INPUT_FILE, OUTPUT_FILE)
    else:
        print(f"错误: 找不到文件，请确认 '{INPUT_FILE}' 这个文件是否确实放在了桌面上。")
