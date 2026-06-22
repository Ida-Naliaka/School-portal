import { Box, Button, Text } from "@chakra-ui/react";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import * as XLSX from "xlsx";

function UnitUpload({ courseId, onUpload }) {
  const [preview, setPreview] = useState([]);
  const [errors, setErrors] = useState([]);

  const onDrop = (acceptedFiles) => {
    const file = acceptedFiles[0];

    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: "binary" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet);

      validateData(json);
    };

    reader.readAsBinaryString(file);
  };

  const { getRootProps, getInputProps } = useDropzone({ onDrop });

  // ------------------------
  // VALIDATION
  // ------------------------
  const validateData = (data) => {
    let errs = [];
    let seenCodes = new Set();

    const cleaned = data.map((row, index) => {
      const missing =
        !row.unitName ||
        !row.unitCode ||
        !row.levelName ||
        !row.year ||
        !row.semester;

      if (missing) {
        errs.push(`Row ${index + 2}: Missing required fields`);
      }

      if (seenCodes.has(row.unitCode)) {
        errs.push(`Row ${index + 2}: Duplicate unitCode`);
      }

      seenCodes.add(row.unitCode);

      return {
        ...row,
        courseId,
      };
    });

    setErrors(errs);
    setPreview(cleaned);
  };

  return (
    <Box border="2px dashed gray" p={6} textAlign="center" {...getRootProps()}>
      <input {...getInputProps()} />

      <Text>Drag & drop Excel file here, or click</Text>

      {errors.length > 0 && (
        <Box mt={4} color="red.500">
          {errors.map((e, i) => (
            <Text key={i}>{e}</Text>
          ))}
        </Box>
      )}

      {preview.length > 0 && (
        <Box mt={4}>
          <Text fontWeight="bold">Preview ({preview.length} rows)</Text>

          {preview.slice(0, 5).map((row, i) => (
            <Text key={i}>
              {row.unitName} - {row.unitCode}
            </Text>
          ))}

          <Button
            mt={3}
            colorScheme="green"
            isDisabled={errors.length > 0}
            onClick={() => onUpload(preview)}
          >
            Upload Valid Data
          </Button>
        </Box>
      )}
    </Box>
  );
}
export default UnitUpload;